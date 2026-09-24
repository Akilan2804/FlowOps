package com.flowops.dto;

import com.flowops.entity.Task;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class CreateTaskRequest {
    private UUID projectId;

    @NotBlank(message = "Task title is required")
    private String title;

    private String description;
    private Task.TaskPriority priority;
    private UUID assigneeId;
    private LocalDate dueDate;
}
