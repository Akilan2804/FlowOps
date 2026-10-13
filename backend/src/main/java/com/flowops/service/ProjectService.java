package com.flowops.service;

import com.flowops.dto.CreateProjectRequest;
import com.flowops.dto.ProjectDto;
import com.flowops.dto.UpdateProjectRequest;
import com.flowops.dto.UserDto;
import com.flowops.entity.Organization;
import com.flowops.entity.Project;
import com.flowops.entity.ProjectMember;
import com.flowops.entity.Task;
import com.flowops.entity.User;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.ProjectMemberRepository;
import com.flowops.repository.ProjectRepository;
import com.flowops.repository.TaskRepository;
import com.flowops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public Page<ProjectDto> getProjects(UUID orgId, User currentUser, String search, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Project> projects;
        if (currentUser.getRole() == User.Role.ADMIN) {
            if (search != null && !search.trim().isEmpty()) {
                projects = projectRepository.searchByOrgId(orgId, search.trim(), pageRequest);
            } else {
                projects = projectRepository.findByOrganizationId(orgId, pageRequest);
            }
        } else {
            projects = projectRepository.findByOrgIdAndUserId(orgId, currentUser.getId(), pageRequest);
        }

        return projects.map(p -> mapToDto(p));
    }

    @Transactional(readOnly = true)
    public ProjectDto getProjectById(UUID id, UUID orgId) {
        Project project = projectRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        return mapToDto(project);
    }

    @Transactional
    public ProjectDto createProject(CreateProjectRequest request, UUID orgId, User currentUser) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        User manager = null;
        if (request.getManagerId() != null) {
            manager = userRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
        } else {
            manager = currentUser;
        }

        Project project = Project.builder()
                .organization(org)
                .name(request.getName())
                .description(request.getDescription())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .manager(manager)
                .status(Project.ProjectStatus.PLANNING)
                .progress(0)
                .build();

        project = projectRepository.save(project);

        // Add manager as member
        projectMemberRepository.save(ProjectMember.builder()
                .project(project)
                .user(manager)
                .roleInProject("MANAGER")
                .build());

        // Add requested members
        if (request.getMemberIds() != null) {
            for (UUID memberId : request.getMemberIds()) {
                if (!memberId.equals(manager.getId())) {
                    User u = userRepository.findById(memberId).orElse(null);
                    if (u != null) {
                        projectMemberRepository.save(ProjectMember.builder()
                                .project(project)
                                .user(u)
                                .roleInProject("MEMBER")
                                .build());

                        notificationService.createNotification(u, org, "PROJECT_ASSIGNED",
                                "Added to Project", "You have been added to project: " + project.getName(),
                                "{\"projectId\":\"" + project.getId() + "\"}");
                    }
                }
            }
        }

        activityLogService.logActivity(org, currentUser, "PROJECT", project.getId(), "PROJECT_CREATED",
                "Created project: " + project.getName());

        return mapToDto(project);
    }

    @Transactional
    public ProjectDto updateProject(UUID id, UpdateProjectRequest request, UUID orgId, User currentUser) {
        Project project = projectRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        if (request.getName() != null) project.setName(request.getName());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getStatus() != null) project.setStatus(request.getStatus());
        if (request.getStartDate() != null) project.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) project.setEndDate(request.getEndDate());
        if (request.getProgress() != null) project.setProgress(request.getProgress());

        if (request.getManagerId() != null) {
            User manager = userRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            project.setManager(manager);
        }

        project = projectRepository.save(project);

        activityLogService.logActivity(project.getOrganization(), currentUser, "PROJECT", project.getId(), "PROJECT_UPDATED",
                "Updated project: " + project.getName());

        return mapToDto(project);
    }

    @Transactional
    public void deleteProject(UUID id, UUID orgId, User currentUser) {
        Project project = projectRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        projectRepository.delete(project);

        activityLogService.logActivity(project.getOrganization(), currentUser, "PROJECT", id, "PROJECT_DELETED",
                "Deleted project: " + project.getName());
    }

    @Transactional
    public void addMember(UUID projectId, UUID userId, UUID orgId, User currentUser) {
        Project project = projectRepository.findByIdAndOrganizationId(projectId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        User member = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!projectMemberRepository.existsByProjectIdAndUserId(projectId, userId)) {
            projectMemberRepository.save(ProjectMember.builder()
                    .project(project)
                    .user(member)
                    .roleInProject("MEMBER")
                    .build());

            notificationService.createNotification(member, project.getOrganization(), "PROJECT_ASSIGNED",
                    "Added to Project", "You have been added to project: " + project.getName(),
                    "{\"projectId\":\"" + project.getId() + "\"}");

            activityLogService.logActivity(project.getOrganization(), currentUser, "PROJECT", project.getId(), "MEMBER_ADDED",
                    "Added " + member.getFullName() + " to project " + project.getName());
        }
    }

    @Transactional
    public void removeMember(UUID projectId, UUID userId, UUID orgId, User currentUser) {
        projectMemberRepository.deleteByProjectIdAndUserId(projectId, userId);

        Project project = projectRepository.findById(projectId).orElse(null);
        if (project != null) {
            activityLogService.logActivity(project.getOrganization(), currentUser, "PROJECT", projectId, "MEMBER_REMOVED",
                    "Removed user from project " + project.getName());
        }
    }

    private ProjectDto mapToDto(Project project) {
        long activeTasks = taskRepository.countByProjectIdAndStatus(project.getId(), Task.TaskStatus.IN_PROGRESS) +
                           taskRepository.countByProjectIdAndStatus(project.getId(), Task.TaskStatus.TODO) +
                           taskRepository.countByProjectIdAndStatus(project.getId(), Task.TaskStatus.IN_REVIEW);
        long completedTasks = taskRepository.countByProjectIdAndStatus(project.getId(), Task.TaskStatus.COMPLETED);

        List<UserDto> members = projectMemberRepository.findByProjectId(project.getId())
                .stream()
                .map(pm -> UserDto.fromEntity(pm.getUser()))
                .collect(Collectors.toList());

        return ProjectDto.fromEntity(project, activeTasks, completedTasks, members);
    }
}
