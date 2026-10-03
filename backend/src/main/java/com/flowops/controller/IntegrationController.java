package com.flowops.controller;

import com.flowops.dto.SlackIntegrationDto;
import com.flowops.security.UserPrincipal;
import com.flowops.service.IntegrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/integrations")
@RequiredArgsConstructor
public class IntegrationController {

    private final IntegrationService integrationService;

    @GetMapping("/slack")
    public ResponseEntity<SlackIntegrationDto> getSlackConfig(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(integrationService.getSlackConfig(userPrincipal.getId()));
    }

    @PostMapping("/slack")
    public ResponseEntity<SlackIntegrationDto> saveSlackConfig(
            @RequestBody SlackIntegrationDto request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(integrationService.saveSlackConfig(userPrincipal.getId(), request));
    }
}
