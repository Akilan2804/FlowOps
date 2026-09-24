package com.flowops.dto;

import com.flowops.entity.ApprovalStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewLeaveRequest {
    @NotNull(message = "Status decision is required")
    private ApprovalStatus status;
    private String reviewerNotes;
}
