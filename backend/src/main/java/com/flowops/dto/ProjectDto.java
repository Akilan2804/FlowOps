package com.flowops.dto;

import com.flowops.entity.Project;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectDto {
    private UUID id;
    private String name;
    private String description;
    private Project.ProjectStatus status;
    private LocalDate startDate;
    private LocalDate endDate;
    private UUID managerId;
    private String managerName;
    private Integer progress;
    private long activeTasks;
    private long completedTasks;
    private List<UserDto> members;
    private OffsetDateTime createdAt;

    public static ProjectDto fromEntity(Project project, long activeTasks, long completedTasks, List<UserDto> members) {
        return ProjectDto.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .status(project.getStatus())
                .startDate(project.getStartDate())
                .endDate(project.getEndDate())
                .managerId(project.getManager() != null ? project.getManager().getId() : null)
                .managerName(project.getManager() != null ? project.getManager().getFullName() : null)
                .progress(project.getProgress())
                .activeTasks(activeTasks)
                .completedTasks(completedTasks)
                .members(members)
                .createdAt(project.getCreatedAt())
                .build();
    }
}
