package com.flowops.controller;

import com.flowops.dto.ApprovalRequestDto;
import com.flowops.dto.ReviewApprovalRequest;
import com.flowops.entity.User;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.UserRepository;
import com.flowops.security.UserPrincipal;
import com.flowops.service.ApprovalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ApprovalService approvalService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Page<ApprovalRequestDto>> getApprovals(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Page<ApprovalRequestDto> pageResult = approvalService.getApprovals(userPrincipal.getOrgId(), currentUser, page,
                size);
        return ResponseEntity.ok(pageResult);
    }

    @PatchMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApprovalRequestDto> reviewApproval(
            @PathVariable UUID id,
            @Valid @RequestBody ReviewApprovalRequest review,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        ApprovalRequestDto req = approvalService.reviewApproval(id, review, userPrincipal.getOrgId(), currentUser);
        return ResponseEntity.ok(req);
    }
}