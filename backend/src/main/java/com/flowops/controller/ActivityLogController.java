package com.flowops.controller;

import com.flowops.dto.ActivityLogDto;
import com.flowops.security.UserPrincipal;
import com.flowops.service.ActivityLogService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/activity")
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    public ActivityLogController(ActivityLogService activityLogService) {
        this.activityLogService = activityLogService;
    }

    @GetMapping
    public ResponseEntity<List<ActivityLogDto>> getRecentActivity(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<ActivityLogDto> logs = activityLogService.getRecentOrgActivity(userPrincipal.getOrgId());
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/entity/{type}/{id}")
    public ResponseEntity<List<ActivityLogDto>> getEntityActivity(
            @PathVariable String type,
            @PathVariable UUID id) {
        List<ActivityLogDto> logs = activityLogService.getEntityActivity(type, id);
        return ResponseEntity.ok(logs);
    }
}
