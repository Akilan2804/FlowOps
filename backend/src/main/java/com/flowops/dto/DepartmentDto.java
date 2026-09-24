package com.flowops.dto;

import com.flowops.entity.Department;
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
public class DepartmentDto {
    private UUID id;
    private String name;
    private String description;
    private UUID headId;
    private String headName;
    private long memberCount;
    private OffsetDateTime createdAt;

    public static DepartmentDto fromEntity(Department dept, long memberCount) {
        return DepartmentDto.builder()
                .id(dept.getId())
                .name(dept.getName())
                .description(dept.getDescription())
                .headId(dept.getHead() != null ? dept.getHead().getId() : null)
                .headName(dept.getHead() != null ? dept.getHead().getFullName() : null)
                .memberCount(memberCount)
                .createdAt(dept.getCreatedAt())
                .build();
    }
}
