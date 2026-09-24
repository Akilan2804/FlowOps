package com.flowops.repository;

import com.flowops.entity.User;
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
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailAndOrganizationId(String email, UUID orgId);

    Optional<User> findByEmail(String email);

    Page<User> findByOrganizationId(UUID orgId, Pageable pageable);

    List<User> findByOrganizationId(UUID orgId);

    List<User> findByOrganizationIdAndRole(UUID orgId, User.Role role);

    List<User> findByDepartmentId(UUID departmentId);

    long countByOrganizationId(UUID orgId);

    long countByOrganizationIdAndStatus(UUID orgId, User.UserStatus status);

    long countByOrganizationIdAndRole(UUID orgId, User.Role role);

    @Query("SELECT u FROM User u WHERE u.organization.id = :orgId AND " +
           "(LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<User> searchByOrgId(@Param("orgId") UUID orgId, @Param("search") String search, Pageable pageable);
}
