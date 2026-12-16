package com.flowops.service;

import com.flowops.dto.AuthSyncRequest;
import com.flowops.dto.UserDto;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.entity.UserSettings;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.UserRepository;
import com.flowops.repository.UserSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final ActivityLogService activityLogService;

    @Transactional
    public UserDto syncUser(AuthSyncRequest request) {
        User user = userRepository.findById(request.getId()).orElse(null);

        if (user == null) {
            // First time login - ensure organization exists or create default org
            Organization org = organizationRepository.findAll().stream().findFirst().orElseGet(() -> {
                // Check if slug already exists before creating
                return organizationRepository.findBySlug("acme-corp").orElseGet(() -> {
                    Organization newOrg = Organization.builder()
                            .name(request.getOrgName() != null ? request.getOrgName() : "Acme Corp")
                            .slug("acme-corp")
                            .build();
                    return organizationRepository.save(newOrg);
                });
            });

            user = userRepository.findByEmailAndOrganizationId(request.getEmail(), org.getId()).orElse(null);

            if (user == null) {
                // Determine role: If provided in request, use it. Otherwise, first user is ADMIN, subsequent users are EMPLOYEE
                User.Role role;
                if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
                    try {
                        role = User.Role.valueOf(request.getRole().trim().toUpperCase());
                    } catch (IllegalArgumentException e) {
                        role = User.Role.EMPLOYEE;
                    }
                } else {
                    long userCount = userRepository.countByOrganizationId(org.getId());
                    role = (userCount == 0) ? User.Role.ADMIN : User.Role.EMPLOYEE;
                }

                user = User.builder()
                        .id(request.getId())
                        .organization(org)
                        .email(request.getEmail())
                        .fullName(request.getFullName() != null ? request.getFullName() : request.getEmail().split("@")[0])
                        .avatarUrl(request.getAvatarUrl())
                        .role(role)
                        .status(User.UserStatus.ACTIVE)
                        .build();

                user = userRepository.save(user);

                // Create default settings for new user
                UserSettings settings = UserSettings.builder()
                        .user(user)
                        .theme("light")
                        .build();
                userSettingsRepository.save(settings);

                activityLogService.logActivity(org, user, "USER", user.getId(), "USER_JOINED", "{\"message\": \"User joined organization\"}");
            }
        } else {
            // Only update avatarUrl from OAuth (e.g. Google profile photo changes)
            // Do NOT overwrite fullName — the user may have changed it manually
            if (request.getAvatarUrl() != null && user.getAvatarUrl() == null) {
                user.setAvatarUrl(request.getAvatarUrl());
                user = userRepository.save(user);
            }
        }

        return UserDto.fromEntity(user);
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserDto.fromEntity(user);
    }
}
