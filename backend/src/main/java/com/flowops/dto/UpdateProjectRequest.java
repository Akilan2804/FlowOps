package com.flowops.dto;

import com.flowops.entity.Project;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class UpdateProjectRequest {
    private String name;
    private String description;
    private Project.ProjectStatus status;
    private LocalDate startDate;
    private LocalDate endDate;
    private UUID managerId;
    private Integer progress;
}
