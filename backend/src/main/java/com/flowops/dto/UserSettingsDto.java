package com.flowops.dto;

import com.flowops.entity.UserSettings;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSettingsDto {
    private String theme;
    private Boolean notificationEmail;
    private Boolean notificationPush;
    private Boolean notificationTaskAssigned;
    private Boolean notificationProjectUpdates;
    private Boolean notificationDeadlineReminders;
    private Boolean notificationApprovalUpdates;

    public static UserSettingsDto fromEntity(UserSettings settings) {
        return UserSettingsDto.builder()
                .theme(settings.getTheme())
                .notificationEmail(settings.getNotificationEmail())
                .notificationPush(settings.getNotificationPush())
                .notificationTaskAssigned(settings.getNotificationTaskAssigned())
                .notificationProjectUpdates(settings.getNotificationProjectUpdates())
                .notificationDeadlineReminders(settings.getNotificationDeadlineReminders())
                .notificationApprovalUpdates(settings.getNotificationApprovalUpdates())
                .build();
    }
}
