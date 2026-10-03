package com.flowops.dto;

import lombok.Data;

@Data
public class SlackIntegrationDto {
    private String webhookUrl;
    private Boolean enabled;
    private Boolean notifyTaskAssigned;
    private Boolean notifyLeaveRequest;
    private Boolean notifyLeaveApproved;
    private Boolean notifyProjectUpdate;
}
