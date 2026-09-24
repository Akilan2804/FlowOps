package com.flowops.dto;

import com.flowops.entity.User;
import lombok.Data;

import java.util.UUID;

@Data
public class UpdateUserRequest {
    private String fullName;
    private User.Role role;
    private UUID departmentId;
    private String phone;
    private String jobTitle;
    private String avatarUrl;
    private User.UserStatus status;
}
