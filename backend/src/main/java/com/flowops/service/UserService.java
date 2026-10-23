package com.flowops.service;

import com.flowops.dto.CreateUserRequest;
import com.flowops.dto.UpdateUserRequest;
import com.flowops.dto.UserDto;
import com.flowops.entity.Department;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.entity.UserSettings;
import com.flowops.exception.BadRequestException;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.DepartmentRepository;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.UserRepository;
import com.flowops.repository.UserSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final OrganizationRepository organizationRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public Page<UserDto> getUsers(UUID orgId, String search, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("fullName").ascending());
        if (search != null && !search.trim().isEmpty()) {
            return userRepository.searchByOrgId(orgId, search.trim(), pageRequest).map(UserDto::fromEntity);
        }
        return userRepository.findByOrganizationId(orgId, pageRequest).map(UserDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public List<UserDto> getAllOrgUsers(UUID orgId) {
        return userRepository.findByOrganizationId(orgId).stream()
                .map(UserDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserDto getUserById(UUID userId, UUID orgId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.getOrganization().getId().equals(orgId)) {
            throw new ResourceNotFoundException("User not found in organization");
        }
        return UserDto.fromEntity(user);
    }

    @Transactional
    public UserDto createUser(CreateUserRequest request, UUID orgId, User currentUser) {
        if (userRepository.findByEmailAndOrganizationId(request.getEmail(), orgId).isPresent()) {
            throw new BadRequestException("User with this email already exists in organization");
        }

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        Department dept = null;
        if (request.getDepartmentId() != null) {
            dept = departmentRepository.findByIdAndOrganizationId(request.getDepartmentId(), orgId)
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        }

        User newUser = User.builder()
                .id(UUID.randomUUID())
                .organization(org)
                .email(request.getEmail())
                .fullName(request.getFullName())
                .role(request.getRole())
                .department(dept)
                .phone(request.getPhone())
                .jobTitle(request.getJobTitle())
                .status(User.UserStatus.ACTIVE)
                .build();

        newUser = userRepository.save(newUser);

        UserSettings settings = UserSettings.builder()
                .user(newUser)
                .theme("light")
                .build();
        userSettingsRepository.save(settings);

        activityLogService.logActivity(org, currentUser, "USER", newUser.getId(), "USER_CREATED",
                "Created employee: " + newUser.getFullName());

        return UserDto.fromEntity(newUser);
    }

    @Transactional
    public UserDto updateUser(UUID userId, UpdateUserRequest request, UUID orgId, User currentUser) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.getOrganization().getId().equals(orgId)) {
            throw new ResourceNotFoundException("User not found in organization");
        }

        if (request.getFullName() != null)
            user.setFullName(request.getFullName());
        if (request.getRole() != null)
            user.setRole(request.getRole());
        if (request.getPhone() != null)
            user.setPhone(request.getPhone());
        if (request.getJobTitle() != null)
            user.setJobTitle(request.getJobTitle());
        if (request.getStatus() != null)
            user.setStatus(request.getStatus());

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findByIdAndOrganizationId(request.getDepartmentId(), orgId)
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            user.setDepartment(dept);
        }

        user = userRepository.save(user);

        activityLogService.logActivity(user.getOrganization(), currentUser, "USER", user.getId(), "USER_UPDATED",
                "Updated employee: " + user.getFullName());

        return UserDto.fromEntity(user);
    }

    @Transactional
    public void deleteUser(UUID userId, UUID orgId, User currentUser) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.getOrganization().getId().equals(orgId)) {
            throw new ResourceNotFoundException("User not found in organization");
        }

        user.setStatus(User.UserStatus.INACTIVE);
        userRepository.save(user);

        activityLogService.logActivity(user.getOrganization(), currentUser, "USER", user.getId(), "USER_DEACTIVATED",
                "Deactivated employee: " + user.getFullName());
    }
}
