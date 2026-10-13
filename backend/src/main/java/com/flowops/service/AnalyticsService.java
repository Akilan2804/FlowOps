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

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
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
        long activeProjects = projectRepository.countByOrganizationIdAndStatus(orgId, Project.ProjectStatus.IN_PROGRESS) +
                               projectRepository.countByOrganizationIdAndStatus(orgId, Project.ProjectStatus.PLANNING);
        long totalEmployees = userRepository.countByOrganizationIdAndStatus(orgId, User.UserStatus.ACTIVE);
        long totalTasks = taskRepository.countByOrganizationId(orgId);
        long completedTasks = taskRepository.countByOrganizationIdAndStatus(orgId, Task.TaskStatus.COMPLETED);

        double completionRate = totalTasks > 0 ? (completedTasks * 100.0) / totalTasks : 0.0;

        long pendingApprovals = leaveRequestRepository.countByOrganizationIdAndStatus(orgId, ApprovalStatus.PENDING) +
                                approvalRequestRepository.countByOrganizationIdAndStatus(orgId, ApprovalStatus.PENDING);

        long myPendingTasks = taskRepository.countByAssigneeIdAndStatus(currentUser.getId(), Task.TaskStatus.TODO) +
                              taskRepository.countByAssigneeIdAndStatus(currentUser.getId(), Task.TaskStatus.IN_PROGRESS);

        // Project Status Distribution
        List<Map<String, Object>> projectDist = new ArrayList<>();
        for (Project.ProjectStatus status : Project.ProjectStatus.values()) {
            long count = projectRepository.countByOrganizationIdAndStatus(orgId, status);
            Map<String, Object> item = new HashMap<>();
            item.put("name", status.name().replace("_", " "));
            item.put("value", count);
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

        // Monthly completion trend (sample 6 months)
        List<Map<String, Object>> trend = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun"};
        int[] sampleCompleted = {12, 19, 25, 31, 28, (int) completedTasks};
        int[] sampleCreated = {15, 22, 28, 35, 32, (int) totalTasks};
        for (int i = 0; i < months.length; i++) {
            Map<String, Object> m = new HashMap<>();
            m.put("month", months[i]);
            m.put("completed", sampleCompleted[i]);
            m.put("created", sampleCreated[i]);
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
