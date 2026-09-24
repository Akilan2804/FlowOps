package com.flowops.dto;

import com.flowops.entity.ActivityLog;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityLogDto {
    private UUID id;
    private UUID userId;
    private String userName;
    private String userAvatar;
    private String entityType;
    private UUID entityId;
    private String action;
    private String details;
    private OffsetDateTime createdAt;

    public static ActivityLogDto fromEntity(ActivityLog log) {
        return ActivityLogDto.builder()
                .id(log.getId())
                .userId(log.getUser() != null ? log.getUser().getId() : null)
                .userName(log.getUser() != null ? log.getUser().getFullName() : "System")
                .userAvatar(log.getUser() != null ? log.getUser().getAvatarUrl() : null)
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .action(log.getAction())
                .details(log.getDetails())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
