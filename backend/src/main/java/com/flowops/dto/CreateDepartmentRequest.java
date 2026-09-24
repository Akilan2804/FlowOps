package com.flowops.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.UUID;

@Data
public class CreateDepartmentRequest {
    @NotBlank(message = "Department name is required")
    private String name;
    private String description;
    private UUID headId;
}
