package com.flowops.controller;

import com.flowops.dto.UserSettingsDto;
import com.flowops.security.UserPrincipal;
import com.flowops.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<UserSettingsDto> getSettings(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserSettingsDto settings = profileService.getSettings(userPrincipal.getId());
        return ResponseEntity.ok(settings);
    }

    @PutMapping
    public ResponseEntity<UserSettingsDto> updateSettings(
            @Valid @RequestBody UserSettingsDto request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserSettingsDto settings = profileService.updateSettings(userPrincipal.getId(), request);
        return ResponseEntity.ok(settings);
    }
}
