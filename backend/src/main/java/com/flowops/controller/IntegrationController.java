package com.flowops.controller;

import com.flowops.dto.SlackIntegrationDto;
import com.flowops.security.UserPrincipal;
import com.flowops.service.IntegrationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/integrations")
@RequiredArgsConstructor
public class IntegrationController {

    private final IntegrationService integrationService;

    @GetMapping("/slack")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SlackIntegrationDto> getSlackConfig(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(integrationService.getSlackConfig(userPrincipal.getId()));
    }

    @PostMapping("/slack")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SlackIntegrationDto> saveSlackConfig(
            @Valid @RequestBody SlackIntegrationDto request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(integrationService.saveSlackConfig(userPrincipal.getId(), request));
    }
}
