package com.flowops.service;

import com.flowops.dto.ActivityLogDto;
import com.flowops.entity.ActivityLog;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    @Transactional
    public void logActivity(Organization org, User user, String entityType, UUID entityId, String action, String details) {
        String jsonDetails = "{}";
        if (details != null) {
            if (details.trim().startsWith("{")) {
                jsonDetails = details;
            } else {
                jsonDetails = "{\"message\": \"" + details.replace("\"", "\\\"") + "\"}";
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

    @Transactional(readOnly = true)
    public List<ActivityLogDto> getEntityActivity(String entityType, UUID entityId) {
        return activityLogRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType, entityId)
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
