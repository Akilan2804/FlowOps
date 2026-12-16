package com.flowops.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.flowops.dto.ActivityLogDto;
import com.flowops.entity.ActivityLog;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public void logActivity(Organization org, User user, String entityType, UUID entityId, String action, String details) {
        String jsonDetails = "{}";
        if (details != null && !details.isBlank()) {
            String trimmed = details.trim();
            if (trimmed.startsWith("{")) {
                try {
                    objectMapper.readTree(trimmed);
                    jsonDetails = trimmed;
                } catch (Exception e) {
                    jsonDetails = serializeMessage(details);
                }
            } else {
                jsonDetails = serializeMessage(details);
            }
        }
        ActivityLog log = ActivityLog.builder()
                .organization(org)
                .user(user)
                .entityType(entityType)
                .entityId(entityId)
                .action(action)
                .details(jsonDetails)
                .build();
        activityLogRepository.save(log);
    }

    private String serializeMessage(String message) {
        try {
            return objectMapper.writeValueAsString(Map.of("message", message));
        } catch (Exception e) {
            return "{}";
        }
    }

    @Transactional(readOnly = true)
    public List<ActivityLogDto> getEntityActivity(String entityType, UUID entityId, UUID orgId) {
        return activityLogRepository.findByEntityTypeAndEntityIdAndOrganizationIdOrderByCreatedAtDesc(entityType, entityId, orgId)
                .stream()
                .map(ActivityLogDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ActivityLogDto> getRecentOrgActivity(UUID orgId) {
        return activityLogRepository.findTop10ByOrganizationIdOrderByCreatedAtDesc(orgId)
                .stream()
                .map(ActivityLogDto::fromEntity)
                .collect(Collectors.toList());
    }
}
