package com.flowops.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.flowops.dto.SlackIntegrationDto;
import com.flowops.entity.Organization;
import com.flowops.exception.BadRequestException;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class IntegrationService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public SlackIntegrationDto getSlackConfig(UUID userId) {
        UUID orgId = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"))
                .getOrganization().getId();

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        Map<String, Object> settings = parseSettings(org.getSettings());
        @SuppressWarnings("unchecked")
        Map<String, Object> slack = (Map<String, Object>) settings.getOrDefault("slack", new HashMap<>());

        SlackIntegrationDto dto = new SlackIntegrationDto();
        dto.setWebhookUrl((String) slack.get("webhookUrl"));
        dto.setEnabled(Boolean.TRUE.equals(slack.get("enabled")));
        dto.setNotifyTaskAssigned(Boolean.TRUE.equals(slack.getOrDefault("notifyTaskAssigned", true)));
        dto.setNotifyLeaveRequest(Boolean.TRUE.equals(slack.getOrDefault("notifyLeaveRequest", true)));
        dto.setNotifyLeaveApproved(Boolean.TRUE.equals(slack.getOrDefault("notifyLeaveApproved", true)));
        dto.setNotifyProjectUpdate(Boolean.TRUE.equals(slack.getOrDefault("notifyProjectUpdate", false)));
        return dto;
    }

    @Transactional
    public SlackIntegrationDto saveSlackConfig(UUID userId, SlackIntegrationDto request) {
        UUID orgId = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"))
                .getOrganization().getId();

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        String webhookUrl = request.getWebhookUrl() != null ? request.getWebhookUrl().trim() : null;
        if (webhookUrl != null && !webhookUrl.isEmpty() && !webhookUrl.startsWith("https://hooks.slack.com/")) {
            throw new BadRequestException("Slack webhook URL must start with https://hooks.slack.com/");
        }

        Map<String, Object> settings = parseSettings(org.getSettings());

        Map<String, Object> slack = new HashMap<>();
        slack.put("webhookUrl", webhookUrl);
        slack.put("enabled", Boolean.TRUE.equals(request.getEnabled()));
        slack.put("notifyTaskAssigned", Boolean.TRUE.equals(request.getNotifyTaskAssigned()));
        slack.put("notifyLeaveRequest", Boolean.TRUE.equals(request.getNotifyLeaveRequest()));
        slack.put("notifyLeaveApproved", Boolean.TRUE.equals(request.getNotifyLeaveApproved()));
        slack.put("notifyProjectUpdate", Boolean.TRUE.equals(request.getNotifyProjectUpdate()));

        settings.put("slack", slack);

        try {
            org.setSettings(objectMapper.writeValueAsString(settings));
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize settings", e);
        }

        organizationRepository.save(org);
        SlackIntegrationDto saved = new SlackIntegrationDto();
        saved.setWebhookUrl(webhookUrl);
        saved.setEnabled(Boolean.TRUE.equals(request.getEnabled()));
        saved.setNotifyTaskAssigned(Boolean.TRUE.equals(request.getNotifyTaskAssigned()));
        saved.setNotifyLeaveRequest(Boolean.TRUE.equals(request.getNotifyLeaveRequest()));
        saved.setNotifyLeaveApproved(Boolean.TRUE.equals(request.getNotifyLeaveApproved()));
        saved.setNotifyProjectUpdate(Boolean.TRUE.equals(request.getNotifyProjectUpdate()));
        return saved;
    }

    /** Get just the Slack webhook URL for sending notifications — used by other services */
    @Transactional(readOnly = true)
    public String getSlackWebhookForOrg(UUID orgId) {
        return organizationRepository.findById(orgId).map(org -> {
            Map<String, Object> settings = parseSettings(org.getSettings());
            @SuppressWarnings("unchecked")
            Map<String, Object> slack = (Map<String, Object>) settings.getOrDefault("slack", new HashMap<>());
            boolean enabled = Boolean.TRUE.equals(slack.get("enabled"));
            if (!enabled) return null;
            return (String) slack.get("webhookUrl");
        }).orElse(null);
    }

    private Map<String, Object> parseSettings(String settingsJson) {
        if (settingsJson == null || settingsJson.trim().isEmpty()) return new HashMap<>();
        try {
            return objectMapper.readValue(settingsJson, new TypeReference<>() {});
        } catch (Exception e) {
            return new HashMap<>();
        }
    }
}
