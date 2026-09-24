package com.flowops.dto;

import com.flowops.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private UUID id;
    private UUID orgId;
    private String email;
    private String fullName;
    private String avatarUrl;
    private User.Role role;
    private UUID departmentId;
    private String departmentName;
    private String phone;
    private String jobTitle;
    private User.UserStatus status;
    private OffsetDateTime createdAt;

    public static UserDto fromEntity(User user) {
        return UserDto.builder()
                .id(user.getId())
                .orgId(user.getOrganization().getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : null)
                .phone(user.getPhone())
                .jobTitle(user.getJobTitle())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
