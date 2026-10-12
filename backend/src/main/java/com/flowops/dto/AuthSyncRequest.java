package com.flowops.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class AuthSyncRequest {
    private UUID id;
    private String email;
    private String fullName;
    private String avatarUrl;
    private String orgName;
    private String role;
}
