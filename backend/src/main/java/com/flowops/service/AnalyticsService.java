package com.flowops.service;

import com.flowops.dto.DashboardStatsDto;
import com.flowops.entity.ApprovalStatus;
import com.flowops.entity.Project;
import com.flowops.entity.Task;
import com.flowops.entity.User;
import com.flowops.repository.ApprovalRequestRepository;
import com.flowops.repository.LeaveRequestRepository;
import com.flowops.repository.ProjectRepository;
import com.flowops.repository.TaskRepository;
import com.flowops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final ApprovalRequestRepository approvalRequestRepository;

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats(UUID orgId, User currentUser) {
        // Single GROUP BY query for project status counts + activeProjects
        Map<Project.ProjectStatus, Long> projectStatusCounts = new HashMap<>();
        for (Object[] row : projectRepository.countByStatusGrouped(orgId)) {
            projectStatusCounts.put((Project.ProjectStatus) row[0], ((Number) row[1]).longValue());
        }
        long activeProjects = projectStatusCounts.getOrDefault(Project.ProjectStatus.IN_PROGRESS, 0L)
                + projectStatusCounts.getOrDefault(Project.ProjectStatus.PLANNING, 0L);

        long totalEmployees = userRepository.countByOrganizationIdAndStatus(orgId, User.UserStatus.ACTIVE);

        // Single GROUP BY query for task status counts
        long totalTasks = 0L;
        long completedTasks = 0L;
        for (Object[] row : taskRepository.countByStatusGrouped(orgId)) {
            Task.TaskStatus st = (Task.TaskStatus) row[0];
            long cnt = ((Number) row[1]).longValue();
            totalTasks += cnt;
            if (st == Task.TaskStatus.COMPLETED) {
                completedTasks = cnt;
            }
        }

        double completionRate = totalTasks > 0 ? (completedTasks * 100.0) / totalTasks : 0.0;

        long pendingApprovals = leaveRequestRepository.countByOrganizationIdAndStatus(orgId, ApprovalStatus.PENDING) +
                                approvalRequestRepository.countByOrganizationIdAndStatus(orgId, ApprovalStatus.PENDING);

        long myPendingTasks = taskRepository.countByAssigneeIdAndStatus(currentUser.getId(), Task.TaskStatus.TODO) +
                              taskRepository.countByAssigneeIdAndStatus(currentUser.getId(), Task.TaskStatus.IN_PROGRESS);

        // Project Status Distribution (reusing map)
        List<Map<String, Object>> projectDist = new ArrayList<>();
        for (Project.ProjectStatus status : Project.ProjectStatus.values()) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", status.name().replace("_", " "));
            item.put("value", projectStatusCounts.getOrDefault(status, 0L));
            projectDist.add(item);
        }

        // Task Priority Distribution
        List<Map<String, Object>> taskPriorityDist = new ArrayList<>();
        List<Object[]> priorityCounts = taskRepository.countByPriorityGrouped(orgId);
        for (Object[] row : priorityCounts) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", row[0].toString());
            item.put("value", row[1]);
            taskPriorityDist.add(item);
        }

        // Monthly completion trend (real data — last 6 months)
        List<Map<String, Object>> trend = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 5; i >= 0; i--) {
            LocalDate monthStart = today.minusMonths(i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            long monthCompleted = taskRepository.countByOrganizationIdAndStatusAndDueDateBetween(
                    orgId, Task.TaskStatus.COMPLETED, monthStart, monthEnd);
            long monthCreated = taskRepository.countByOrganizationIdAndCreatedAtBetween(
                    orgId,
                    OffsetDateTime.of(monthStart.atStartOfDay(), ZoneOffset.UTC),
                    OffsetDateTime.of(monthEnd.plusDays(1).atStartOfDay(), ZoneOffset.UTC));
            Map<String, Object> m = new HashMap<>();
            m.put("month", monthStart.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            m.put("completed", monthCompleted);
            m.put("created", monthCreated);
            trend.add(m);
        }

        return DashboardStatsDto.builder()
                .activeProjects(activeProjects)
                .totalEmployees(totalEmployees)
                .taskCompletionRate(Math.round(completionRate * 10.0) / 10.0)
                .totalTasks(totalTasks)
                .completedTasks(completedTasks)
                .pendingApprovals(pendingApprovals)
                .myPendingTasks(myPendingTasks)
                .projectStatusDistribution(projectDist)
                .taskPriorityDistribution(taskPriorityDist)
                .monthlyCompletionTrend(trend)
                .build();
    }
}
