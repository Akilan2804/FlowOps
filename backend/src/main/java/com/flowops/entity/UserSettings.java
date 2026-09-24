package com.flowops.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_settings")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Builder.Default
    private String theme = "light";

    @Column(name = "notification_email")
    @Builder.Default
    private Boolean notificationEmail = true;

    @Column(name = "notification_push")
    @Builder.Default
    private Boolean notificationPush = true;

    @Column(name = "notification_task_assigned")
    @Builder.Default
    private Boolean notificationTaskAssigned = true;

    @Column(name = "notification_project_updates")
    @Builder.Default
    private Boolean notificationProjectUpdates = true;

    @Column(name = "notification_deadline_reminders")
    @Builder.Default
    private Boolean notificationDeadlineReminders = true;

    @Column(name = "notification_approval_updates")
    @Builder.Default
    private Boolean notificationApprovalUpdates = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;
}
