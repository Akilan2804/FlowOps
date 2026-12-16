package com.flowops.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class AuthSyncRequest {
    @NotNull(message = "User ID is required")
    private UUID id;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;

    private String fullName;
    private String avatarUrl;
    private String orgName;
    private String role;
}
