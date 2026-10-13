package com.flowops.controller;

import com.flowops.dto.CreateLeaveRequest;
import com.flowops.dto.LeaveRequestDto;
import com.flowops.dto.ReviewLeaveRequest;
import com.flowops.entity.User;
import com.flowops.repository.UserRepository;
import com.flowops.security.UserPrincipal;
import com.flowops.service.LeaveRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/leave")
@RequiredArgsConstructor
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Page<LeaveRequestDto>> getLeaveRequests(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new com.flowops.exception.ResourceNotFoundException("User not found"));
        Page<LeaveRequestDto> pageResult = leaveRequestService.getLeaveRequests(userPrincipal.getOrgId(), currentUser, page, size);
        return ResponseEntity.ok(pageResult);
    }

    @PostMapping
    public ResponseEntity<LeaveRequestDto> submitLeaveRequest(
            @Valid @RequestBody CreateLeaveRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new com.flowops.exception.ResourceNotFoundException("User not found"));
        LeaveRequestDto leaveReq = leaveRequestService.submitLeaveRequest(request, userPrincipal.getOrgId(), currentUser);
        return ResponseEntity.ok(leaveReq);
    }

    @PatchMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<LeaveRequestDto> reviewLeaveRequest(
            @PathVariable UUID id,
            @Valid @RequestBody ReviewLeaveRequest review,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new com.flowops.exception.ResourceNotFoundException("User not found"));
        LeaveRequestDto req = leaveRequestService.reviewLeaveRequest(id, review, userPrincipal.getOrgId(), currentUser);
        return ResponseEntity.ok(req);
    }
}
