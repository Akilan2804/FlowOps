package com.flowops.controller;

import com.flowops.dto.SupportRequestDto;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.UserRepository;
import com.flowops.security.UserPrincipal;
import com.flowops.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support")
public class SupportController {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final NotificationService notificationService;

    public SupportController(UserRepository userRepository,
                             OrganizationRepository organizationRepository,
                             NotificationService notificationService) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.notificationService = notificationService;
    }

    @PostMapping("/ticket")
    @Transactional
    public ResponseEntity<Map<String, String>> submitTicket(
            @Valid @RequestBody SupportRequestDto request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        User sender = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Organization org = organizationRepository.findById(sender.getOrganization().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        // Find all admins in the organization to receive the ticket
        List<User> admins = userRepository.findByOrganizationIdAndRole(org.getId(), User.Role.ADMIN);

        String messageTitle = "Support Ticket: " + request.getSubject();
        String messageBody = "From: " + sender.getFullName() + " (" + sender.getEmail() + ")\n\n" + request.getMessage();

        for (User admin : admins) {
            notificationService.createNotification(
                    admin,
                    org,
                    "SUPPORT_TICKET",
                    messageTitle,
                    messageBody,
                    "{}"
            );
        }

        return ResponseEntity.ok(Map.of("message", "Support ticket submitted successfully. Admins have been notified."));
    }
}
