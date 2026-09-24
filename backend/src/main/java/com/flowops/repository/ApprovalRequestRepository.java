package com.flowops.repository;

import com.flowops.entity.ApprovalRequest;
import com.flowops.entity.ApprovalStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApprovalRequestRepository extends JpaRepository<ApprovalRequest, UUID> {

    Page<ApprovalRequest> findByOrganizationId(UUID orgId, Pageable pageable);

    Page<ApprovalRequest> findByApproverId(UUID approverId, Pageable pageable);

    Page<ApprovalRequest> findByRequesterId(UUID requesterId, Pageable pageable);

    Optional<ApprovalRequest> findByIdAndOrganizationId(UUID id, UUID orgId);

    long countByOrganizationIdAndStatus(UUID orgId, ApprovalStatus status);

    long countByApproverIdAndStatus(UUID approverId, ApprovalStatus status);
}
