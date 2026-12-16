package com.flowops.service;

import com.flowops.dto.UpdateUserRequest;
import com.flowops.dto.UserDto;
import com.flowops.dto.UserSettingsDto;
import com.flowops.entity.User;
import com.flowops.entity.UserSettings;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.UserRepository;
import com.flowops.repository.UserSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final UserSettingsRepository userSettingsRepository;

    @Transactional(readOnly = true)
    public UserDto getProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserDto.fromEntity(user);
    }

    @Transactional
    public UserDto updateProfile(UUID userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getJobTitle() != null) user.setJobTitle(request.getJobTitle());
        if (request.getAvatarUrl() != null) user.setAvatarUrl(request.getAvatarUrl());

        user = userRepository.save(user);
        return UserDto.fromEntity(user);
    }

    @Transactional
    public UserSettingsDto getSettings(UUID userId) {
        UserSettings settings = userSettingsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                    UserSettings newSettings = UserSettings.builder().user(user).build();
                    return userSettingsRepository.save(newSettings);
                });
        return UserSettingsDto.fromEntity(settings);
    }

    @Transactional
    public UserSettingsDto updateSettings(UUID userId, UserSettingsDto request) {
        UserSettings settings = userSettingsRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Settings not found"));

        if (request.getTheme() != null) {
            String t = request.getTheme().trim().toLowerCase();
            if (!t.equals("light") && !t.equals("dark")) {
                throw new com.flowops.exception.BadRequestException("Theme must be 'light' or 'dark'");
            }
            settings.setTheme(t);
        }
        if (request.getNotificationEmail() != null) settings.setNotificationEmail(request.getNotificationEmail());
        if (request.getNotificationPush() != null) settings.setNotificationPush(request.getNotificationPush());
        if (request.getNotificationTaskAssigned() != null) settings.setNotificationTaskAssigned(request.getNotificationTaskAssigned());
        if (request.getNotificationProjectUpdates() != null) settings.setNotificationProjectUpdates(request.getNotificationProjectUpdates());
        if (request.getNotificationDeadlineReminders() != null) settings.setNotificationDeadlineReminders(request.getNotificationDeadlineReminders());
        if (request.getNotificationApprovalUpdates() != null) settings.setNotificationApprovalUpdates(request.getNotificationApprovalUpdates());

        settings = userSettingsRepository.save(settings);
        return UserSettingsDto.fromEntity(settings);
    }
}
