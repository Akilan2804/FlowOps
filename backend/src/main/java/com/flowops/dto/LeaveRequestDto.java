package com.flowops.dto;

import com.flowops.entity.ApprovalStatus;
import com.flowops.entity.LeaveRequest;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRequestDto {
    private UUID id;
    private UUID userId;
    private String userName;
    private String userAvatar;
    private LeaveRequest.LeaveType leaveType;
    private LocalDate startDate;
    private LocalDate endDate;
    private String reason;
    private ApprovalStatus status;
    private UUID approverId;
    private String approverName;
    private String reviewerNotes;
    private OffsetDateTime createdAt;

    public static LeaveRequestDto fromEntity(LeaveRequest req) {
        return LeaveRequestDto.builder()
                .id(req.getId())
                .userId(req.getUser().getId())
                .userName(req.getUser().getFullName())
                .userAvatar(req.getUser().getAvatarUrl())
                .leaveType(req.getLeaveType())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .reason(req.getReason())
                .status(req.getStatus())
                .approverId(req.getApprover() != null ? req.getApprover().getId() : null)
                .approverName(req.getApprover() != null ? req.getApprover().getFullName() : null)
                .reviewerNotes(req.getReviewerNotes())
                .createdAt(req.getCreatedAt())
                .build();
    }
}
