package com.flowops.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
public class CreateProjectRequest {
    @NotBlank(message = "Project name is required")
    private String name;
    private String description;
    private LocalDate startDate;
    private LocalDate endDate;
    private UUID managerId;
    private List<UUID> memberIds;
}
