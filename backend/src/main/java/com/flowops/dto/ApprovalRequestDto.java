package com.flowops.dto;

import com.flowops.entity.ApprovalRequest;
import com.flowops.entity.ApprovalStatus;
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
public class ApprovalRequestDto {
    private UUID id;
    private UUID requesterId;
    private String requesterName;
    private String requesterAvatar;
    private String type;
    private ApprovalStatus status;
    private String data;
    private String notes;
    private OffsetDateTime createdAt;

    public static ApprovalRequestDto fromEntity(ApprovalRequest req) {
        return ApprovalRequestDto.builder()
                .id(req.getId())
                .requesterId(req.getRequester().getId())
                .requesterName(req.getRequester().getFullName())
                .requesterAvatar(req.getRequester().getAvatarUrl())
                .type(req.getType())
                .status(req.getStatus())
                .data(req.getData())
                .notes(req.getNotes())
                .createdAt(req.getCreatedAt())
                .build();
    }
}
