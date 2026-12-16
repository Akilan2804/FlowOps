package com.flowops.repository;

import com.flowops.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TaskRepository extends JpaRepository<Task, UUID> {

    Page<Task> findByOrganizationId(UUID orgId, Pageable pageable);

    Optional<Task> findByIdAndOrganizationId(UUID id, UUID orgId);

    List<Task> findByProjectId(UUID projectId);

    Page<Task> findByAssigneeId(UUID assigneeId, Pageable pageable);

    List<Task> findByAssigneeId(UUID assigneeId);

    long countByOrganizationId(UUID orgId);

    long countByOrganizationIdAndStatus(UUID orgId, Task.TaskStatus status);

    long countByProjectId(UUID projectId);

    long countByProjectIdAndStatus(UUID projectId, Task.TaskStatus status);

    long countByAssigneeId(UUID assigneeId);

    long countByAssigneeIdAndStatus(UUID assigneeId, Task.TaskStatus status);

    @Query("SELECT t FROM Task t WHERE t.organization.id = :orgId " +
           "AND (:assigneeId IS NULL OR t.assignee.id = :assigneeId) " +
           "AND (:projectId IS NULL OR t.project.id = :projectId) " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:search IS NULL OR :search = '' OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Task> findFiltered(
            @Param("orgId") UUID orgId,
            @Param("assigneeId") UUID assigneeId,
            @Param("projectId") UUID projectId,
            @Param("status") Task.TaskStatus status,
            @Param("search") String search,
            Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.organization.id = :orgId AND " +
           "LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Task> searchByOrgId(@Param("orgId") UUID orgId, @Param("search") String search, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.assignee.id = :userId AND t.dueDate <= :date AND t.status != 'COMPLETED'")
    List<Task> findUpcomingDeadlines(@Param("userId") UUID userId, @Param("date") LocalDate date);

    @Query("SELECT t.status, COUNT(t) FROM Task t WHERE t.organization.id = :orgId GROUP BY t.status")
    List<Object[]> countByStatusGrouped(@Param("orgId") UUID orgId);

    @Query("SELECT t.priority, COUNT(t) FROM Task t WHERE t.organization.id = :orgId GROUP BY t.priority")
    List<Object[]> countByPriorityGrouped(@Param("orgId") UUID orgId);

    long countByOrganizationIdAndStatusAndDueDateBetween(
            UUID organizationId, Task.TaskStatus status, LocalDate dueDateStart, LocalDate dueDateEnd);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.organization.id = :orgId " +
           "AND t.createdAt >= :start AND t.createdAt < :end")
    long countByOrganizationIdAndCreatedAtBetween(
            @Param("orgId") UUID orgId,
            @Param("start") OffsetDateTime start,
            @Param("end") OffsetDateTime end);
}
