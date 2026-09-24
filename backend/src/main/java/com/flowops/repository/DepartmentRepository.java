package com.flowops.repository;

import com.flowops.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    List<Department> findByOrganizationId(UUID orgId);
    Optional<Department> findByIdAndOrganizationId(UUID id, UUID orgId);
    boolean existsByNameAndOrganizationId(String name, UUID orgId);
    long countByOrganizationId(UUID orgId);
}
