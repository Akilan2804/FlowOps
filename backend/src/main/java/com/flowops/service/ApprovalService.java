package com.flowops.service;

import com.flowops.dto.ApprovalRequestDto;
import com.flowops.dto.ReviewApprovalRequest;
import com.flowops.entity.ApprovalRequest;
import com.flowops.entity.ApprovalStatus;
import com.flowops.entity.User;
import com.flowops.exception.BadRequestException;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.ApprovalRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private final ApprovalRequestRepository approvalRequestRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public Page<ApprovalRequestDto> getApprovals(UUID orgId, User currentUser, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());

        if (currentUser.getRole() == User.Role.EMPLOYEE) {
            return approvalRequestRepository.findByRequesterId(currentUser.getId(), pageRequest)
                    .map(ApprovalRequestDto::fromEntity);
        } else {
            return approvalRequestRepository.findByOrganizationId(orgId, pageRequest)
                    .map(ApprovalRequestDto::fromEntity);
        }
    }

    @Transactional
    public ApprovalRequestDto reviewApproval(UUID id, ReviewApprovalRequest review, UUID orgId, User reviewer) {
        if (review.getStatus() == ApprovalStatus.PENDING) {
            throw new BadRequestException("Review status must be APPROVED or REJECTED");
        }

        ApprovalRequest req = approvalRequestRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Approval request not found"));

        if (req.getStatus() != ApprovalStatus.PENDING) {
            throw new BadRequestException("Approval request has already been reviewed");
        }

        req.setStatus(review.getStatus());
        req.setApprover(reviewer);
        req.setNotes(review.getNotes());

        req = approvalRequestRepository.save(req);

        notificationService.createNotification(req.getRequester(), req.getOrganization(), "APPROVAL_DECISION",
                "Approval Request " + review.getStatus(),
                "Your request (" + req.getType() + ") was " + review.getStatus().name().toLowerCase() + " by "
                        + reviewer.getFullName(),
                "{\"approvalId\":\"" + req.getId() + "\"}");

        activityLogService.logActivity(req.getOrganization(), reviewer, "APPROVAL", req.getId(), "APPROVAL_REVIEWED",
                "Reviewed approval request: " + review.getStatus());

        return ApprovalRequestDto.fromEntity(req);
    }
}
