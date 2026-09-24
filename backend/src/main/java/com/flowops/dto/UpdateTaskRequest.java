package com.flowops.dto;

import com.flowops.entity.Task;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class UpdateTaskRequest {
    private String title;
    private String description;
    private Task.TaskStatus status;
    private Task.TaskPriority priority;
    private UUID assigneeId;
    private LocalDate dueDate;
}
