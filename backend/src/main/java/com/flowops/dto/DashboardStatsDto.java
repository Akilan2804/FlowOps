package com.flowops.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private long activeProjects;
    private long totalEmployees;
    private double taskCompletionRate;
    private long totalTasks;
    private long completedTasks;
    private long pendingApprovals;
    private long myPendingTasks;
    private List<Map<String, Object>> projectStatusDistribution;
    private List<Map<String, Object>> taskPriorityDistribution;
    private List<Map<String, Object>> monthlyCompletionTrend;
}
