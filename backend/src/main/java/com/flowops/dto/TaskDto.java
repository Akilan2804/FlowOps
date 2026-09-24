package com.flowops.dto;

import com.flowops.entity.Task;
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
public class TaskDto {
    private UUID id;
    private UUID projectId;
    private String projectName;
    private String title;
    private String description;
    private Task.TaskStatus status;
    private Task.TaskPriority priority;
    private UUID assigneeId;
    private String assigneeName;
    private String assigneeAvatar;
    private UUID createdById;
    private String createdByName;
    private LocalDate dueDate;
    private long commentCount;
    private long attachmentCount;
    private OffsetDateTime createdAt;

    public static TaskDto fromEntity(Task task, long commentCount, long attachmentCount) {
        return TaskDto.builder()
                .id(task.getId())
                .projectId(task.getProject() != null ? task.getProject().getId() : null)
                .projectName(task.getProject() != null ? task.getProject().getName() : null)
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .assigneeId(task.getAssignee() != null ? task.getAssignee().getId() : null)
                .assigneeName(task.getAssignee() != null ? task.getAssignee().getFullName() : null)
                .assigneeAvatar(task.getAssignee() != null ? task.getAssignee().getAvatarUrl() : null)
                .createdById(task.getCreatedBy() != null ? task.getCreatedBy().getId() : null)
                .createdByName(task.getCreatedBy() != null ? task.getCreatedBy().getFullName() : null)
                .dueDate(task.getDueDate())
                .commentCount(commentCount)
                .attachmentCount(attachmentCount)
                .createdAt(task.getCreatedAt())
                .build();
    }
}
