package com.flowops.service;

import com.flowops.dto.CreateLeaveRequest;
import com.flowops.dto.LeaveRequestDto;
import com.flowops.dto.ReviewLeaveRequest;
import com.flowops.entity.ApprovalStatus;
import com.flowops.entity.LeaveRequest;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.LeaveRequestRepository;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;
    private final SlackIntegrationService slackIntegrationService;
    private final IntegrationService integrationService;

    @Transactional(readOnly = true)
    public Page<LeaveRequestDto> getLeaveRequests(UUID orgId, User currentUser, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());

        if (currentUser.getRole() == User.Role.EMPLOYEE) {
            return leaveRequestRepository.findByUserId(currentUser.getId(), pageRequest)
                    .map(LeaveRequestDto::fromEntity);
        } else {
            return leaveRequestRepository.findByOrganizationId(orgId, pageRequest)
                    .map(LeaveRequestDto::fromEntity);
        }
    }

    @Transactional
    public LeaveRequestDto submitLeaveRequest(CreateLeaveRequest request, UUID orgId, User currentUser) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        LeaveRequest leaveReq = LeaveRequest.builder()
                .organization(org)
                .user(currentUser)
                .leaveType(request.getLeaveType())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .reason(request.getReason())
                .status(ApprovalStatus.PENDING)
                .build();

        leaveReq = leaveRequestRepository.save(leaveReq);

        // Notify managers and admins in-app
        List<User> managers = userRepository.findByOrganizationIdAndRole(orgId, User.Role.MANAGER);
        for (User manager : managers) {
            notificationService.createNotification(manager, org, "LEAVE_SUBMITTED",
                    "Leave Request Submitted", currentUser.getFullName() + " requested " + request.getLeaveType() + " leave",
                    "{\"leaveId\":\"" + leaveReq.getId() + "\"}");
        }

        activityLogService.logActivity(org, currentUser, "LEAVE", leaveReq.getId(), "LEAVE_SUBMITTED",
                "Submitted leave request for " + request.getStartDate() + " to " + request.getEndDate());

        // 🔔 Slack Notification
        String webhookUrl = integrationService.getSlackWebhookForOrg(orgId);
        slackIntegrationService.sendMessage(webhookUrl,
                "🗓️ *New Leave Request* — *" + currentUser.getFullName() + "* has requested *"
                        + request.getLeaveType() + "* leave from " + request.getStartDate()
                        + " to " + request.getEndDate()
                        + (request.getReason() != null ? "\n> _" + request.getReason() + "_" : "")
                        + "\n→ Review it in FlowOps.");

        return LeaveRequestDto.fromEntity(leaveReq);
    }

    @Transactional
    public LeaveRequestDto reviewLeaveRequest(UUID id, ReviewLeaveRequest review, UUID orgId, User reviewer) {
        LeaveRequest req = leaveRequestRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));

        req.setStatus(review.getStatus());
        req.setApprover(reviewer);
        req.setReviewerNotes(review.getReviewerNotes());

        req = leaveRequestRepository.save(req);

        // Notify employee in-app
        notificationService.createNotification(req.getUser(), req.getOrganization(), "LEAVE_DECISION",
                "Leave Request " + review.getStatus(),
                "Your leave request has been " + review.getStatus().name().toLowerCase() + " by " + reviewer.getFullName(),
                "{\"leaveId\":\"" + req.getId() + "\"}");

        activityLogService.logActivity(req.getOrganization(), reviewer, "LEAVE", req.getId(), "LEAVE_REVIEWED",
                "Reviewed leave request: " + review.getStatus());

        // 🔔 Slack Notification
        String webhookUrl = integrationService.getSlackWebhookForOrg(orgId);
        boolean approved = review.getStatus() == ApprovalStatus.APPROVED;
        slackIntegrationService.sendMessage(webhookUrl,
                (approved ? "✅" : "❌") + " *Leave Request " + (approved ? "Approved" : "Rejected") + "* — "
                        + "*" + req.getUser().getFullName() + "'s* "
                        + req.getLeaveType() + " leave was *" + review.getStatus().name().toLowerCase()
                        + "* by " + reviewer.getFullName() + ".");

        return LeaveRequestDto.fromEntity(req);
    }
}
