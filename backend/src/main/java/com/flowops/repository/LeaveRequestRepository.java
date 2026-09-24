package com.flowops.repository;

import com.flowops.entity.ApprovalStatus;
import com.flowops.entity.LeaveRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, UUID> {

    Page<LeaveRequest> findByOrganizationId(UUID orgId, Pageable pageable);

    Page<LeaveRequest> findByUserId(UUID userId, Pageable pageable);

    List<LeaveRequest> findByUserId(UUID userId);

    Optional<LeaveRequest> findByIdAndOrganizationId(UUID id, UUID orgId);

    long countByOrganizationIdAndStatus(UUID orgId, ApprovalStatus status);

    long countByUserIdAndStatus(UUID userId, ApprovalStatus status);

    Page<LeaveRequest> findByOrganizationIdAndStatus(UUID orgId, ApprovalStatus status, Pageable pageable);
}
