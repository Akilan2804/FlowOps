package com.flowops.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SupportRequestDto {
    @NotBlank(message = "Subject is required")
    private String subject;

    @NotBlank(message = "Message is required")
    private String message;
}
