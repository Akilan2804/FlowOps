package com.flowops.repository;

import com.flowops.entity.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {

    Page<Project> findByOrganizationId(UUID orgId, Pageable pageable);

    Optional<Project> findByIdAndOrganizationId(UUID id, UUID orgId);

    List<Project> findByOrganizationIdAndManagerId(UUID orgId, UUID managerId);

    long countByOrganizationId(UUID orgId);

    long countByOrganizationIdAndStatus(UUID orgId, Project.ProjectStatus status);

    @Query("SELECT p.status, COUNT(p) FROM Project p WHERE p.organization.id = :orgId GROUP BY p.status")
    List<Object[]> countByStatusGrouped(@Param("orgId") UUID orgId);

    @Query("SELECT p FROM Project p WHERE p.organization.id = :orgId AND " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Project> searchByOrgId(@Param("orgId") UUID orgId, @Param("search") String search, Pageable pageable);

    @Query("SELECT p FROM Project p JOIN ProjectMember pm ON pm.project.id = p.id " +
           "WHERE pm.user.id = :userId")
    List<Project> findProjectsByMemberId(@Param("userId") UUID userId);

    @Query("SELECT p FROM Project p WHERE p.organization.id = :orgId AND " +
           "(p.manager.id = :userId OR p.id IN (SELECT pm.project.id FROM ProjectMember pm WHERE pm.user.id = :userId)) " +
           "AND (:search IS NULL OR :search = '' OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Project> findByOrgIdAndUserId(@Param("orgId") UUID orgId, @Param("userId") UUID userId, @Param("search") String search, Pageable pageable);
}
