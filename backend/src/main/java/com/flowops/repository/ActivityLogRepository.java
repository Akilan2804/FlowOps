package com.flowops.repository;

import com.flowops.entity.ActivityLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, UUID> {

    Page<ActivityLog> findByOrganizationIdOrderByCreatedAtDesc(UUID orgId, Pageable pageable);

    List<ActivityLog> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(String entityType, UUID entityId);

    List<ActivityLog> findByEntityTypeAndEntityIdAndOrganizationIdOrderByCreatedAtDesc(String entityType, UUID entityId, UUID orgId);

    Page<ActivityLog> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    List<ActivityLog> findTop10ByOrganizationIdOrderByCreatedAtDesc(UUID orgId);
}
