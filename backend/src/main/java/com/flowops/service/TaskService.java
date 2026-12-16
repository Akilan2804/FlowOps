package com.flowops.service;

import com.flowops.dto.CommentDto;
import com.flowops.dto.CreateCommentRequest;
import com.flowops.dto.CreateTaskRequest;
import com.flowops.dto.TaskDto;
import com.flowops.dto.UpdateTaskRequest;
import com.flowops.entity.Comment;
import com.flowops.entity.Organization;
import com.flowops.entity.Project;
import com.flowops.entity.Task;
import com.flowops.entity.User;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.AttachmentRepository;
import com.flowops.repository.CommentRepository;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.ProjectRepository;
import com.flowops.repository.TaskRepository;
import com.flowops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final AttachmentRepository attachmentRepository;
    private final OrganizationRepository organizationRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public Page<TaskDto> getTasks(UUID orgId, User currentUser, String search, UUID projectId, Task.TaskStatus status, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 200);
        PageRequest pageRequest = PageRequest.of(safePage, safeSize, Sort.by("createdAt").descending());

        UUID assigneeFilter = (currentUser.getRole() == User.Role.EMPLOYEE) ? currentUser.getId() : null;
        String searchFilter = (search != null && !search.trim().isEmpty()) ? search.trim() : null;

        Page<Task> tasks = taskRepository.findFiltered(orgId, assigneeFilter, projectId, status, searchFilter, pageRequest);
        return tasks.map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public TaskDto getTaskById(UUID id, UUID orgId) {
        Task task = taskRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        return mapToDto(task);
    }

    @Transactional(readOnly = true)
    public List<TaskDto> getTasksByProjectId(UUID projectId, UUID orgId) {
        projectRepository.findByIdAndOrganizationId(projectId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        return taskRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskDto createTask(CreateTaskRequest request, UUID orgId, User currentUser) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        Project project = null;
        if (request.getProjectId() != null) {
            project = projectRepository.findByIdAndOrganizationId(request.getProjectId(), orgId)
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        }

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .filter(u -> u.getOrganization().getId().equals(orgId))
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
        }

        Task task = Task.builder()
                .organization(org)
                .project(project)
                .title(request.getTitle())
                .description(request.getDescription())
                .status(Task.TaskStatus.TODO)
                .priority(request.getPriority() != null ? request.getPriority() : Task.TaskPriority.MEDIUM)
                .assignee(assignee)
                .createdBy(currentUser)
                .dueDate(request.getDueDate())
                .build();

        task = taskRepository.save(task);

        if (assignee != null) {
            notificationService.createNotification(assignee, org, "TASK_ASSIGNED",
                    "New Task Assigned", "You have been assigned task: " + task.getTitle(),
                    "{\"taskId\":\"" + task.getId() + "\"}");
        }

        activityLogService.logActivity(org, currentUser, "TASK", task.getId(), "TASK_CREATED",
                "Created task: " + task.getTitle());

        return mapToDto(task);
    }

    @Transactional
    public TaskDto updateTask(UUID id, UpdateTaskRequest request, UUID orgId, User currentUser) {
        Task task = taskRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());

        if (request.getAssigneeId() != null) {
            User newAssignee = userRepository.findById(request.getAssigneeId())
                    .filter(u -> u.getOrganization().getId().equals(orgId))
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            if (task.getAssignee() == null || !task.getAssignee().getId().equals(newAssignee.getId())) {
                task.setAssignee(newAssignee);
                notificationService.createNotification(newAssignee, task.getOrganization(), "TASK_ASSIGNED",
                        "Task Reassigned", "Task assigned to you: " + task.getTitle(),
                        "{\"taskId\":\"" + task.getId() + "\"}");
            }
        }

        task = taskRepository.save(task);

        // Update project progress if task completed/updated
        if (task.getProject() != null) {
            updateProjectProgress(task.getProject().getId());
        }

        activityLogService.logActivity(task.getOrganization(), currentUser, "TASK", task.getId(), "TASK_UPDATED",
                "Updated task: " + task.getTitle() + " -> " + task.getStatus());

        return mapToDto(task);
    }

    @Transactional
    public TaskDto updateTaskStatus(UUID id, Task.TaskStatus status, UUID orgId, User currentUser) {
        Task task = taskRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        task.setStatus(status);
        task = taskRepository.save(task);

        if (task.getProject() != null) {
            updateProjectProgress(task.getProject().getId());
        }

        activityLogService.logActivity(task.getOrganization(), currentUser, "TASK", task.getId(), "TASK_STATUS_CHANGED",
                "Task '" + task.getTitle() + "' moved to " + status);

        return mapToDto(task);
    }

    @Transactional
    public void deleteTask(UUID id, UUID orgId, User currentUser) {
        Task task = taskRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        UUID projectId = task.getProject() != null ? task.getProject().getId() : null;
        taskRepository.delete(task);

        if (projectId != null) {
            updateProjectProgress(projectId);
        }

        activityLogService.logActivity(task.getOrganization(), currentUser, "TASK", id, "TASK_DELETED",
                "Deleted task: " + task.getTitle());
    }

    // Comments
    @Transactional(readOnly = true)
    public List<CommentDto> getTaskComments(UUID taskId, UUID orgId) {
        taskRepository.findByIdAndOrganizationId(taskId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        return commentRepository.findByTaskIdOrderByCreatedAtAsc(taskId)
                .stream()
                .map(CommentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentDto addComment(UUID taskId, CreateCommentRequest request, UUID orgId, User currentUser) {
        Task task = taskRepository.findByIdAndOrganizationId(taskId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        Comment comment = Comment.builder()
                .task(task)
                .user(currentUser)
                .content(request.getContent())
                .build();

        comment = commentRepository.save(comment);

        if (task.getAssignee() != null && !task.getAssignee().getId().equals(currentUser.getId())) {
            notificationService.createNotification(task.getAssignee(), task.getOrganization(), "TASK_COMMENT",
                    "New Task Comment", currentUser.getFullName() + " commented on: " + task.getTitle(),
                    "{\"taskId\":\"" + task.getId() + "\"}");
        }

        return CommentDto.fromEntity(comment);
    }

    private void updateProjectProgress(UUID projectId) {
        Project project = projectRepository.findById(projectId).orElse(null);
        if (project != null) {
            long total = taskRepository.countByProjectId(projectId);
            if (total > 0) {
                long completed = taskRepository.countByProjectIdAndStatus(projectId, Task.TaskStatus.COMPLETED);
                int progress = (int) ((completed * 100) / total);
                project.setProgress(progress);
                if (progress == 100) {
                    project.setStatus(Project.ProjectStatus.COMPLETED);
                } else if (project.getStatus() == Project.ProjectStatus.COMPLETED) {
                    project.setStatus(Project.ProjectStatus.IN_PROGRESS);
                }
            } else {
                project.setProgress(0);
            }
            projectRepository.save(project);
        }
    }

    private TaskDto mapToDto(Task task) {
        long comments = commentRepository.countByTaskId(task.getId());
        long attachments = attachmentRepository.countByTaskId(task.getId());
        return TaskDto.fromEntity(task, comments, attachments);
    }
}
