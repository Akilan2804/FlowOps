package com.flowops.service;

import com.flowops.dto.CreateDepartmentRequest;
import com.flowops.dto.DepartmentDto;
import com.flowops.entity.Department;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.exception.BadRequestException;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.DepartmentRepository;
import com.flowops.repository.OrganizationRepository;
import com.flowops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public List<DepartmentDto> getDepartments(UUID orgId) {
        return departmentRepository.findByOrganizationId(orgId).stream()
                .map(dept -> {
                    long memberCount = userRepository.findByDepartmentId(dept.getId()).size();
                    return DepartmentDto.fromEntity(dept, memberCount);
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DepartmentDto getDepartment(UUID id, UUID orgId) {
        Department dept = departmentRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        long memberCount = userRepository.findByDepartmentId(dept.getId()).size();
        return DepartmentDto.fromEntity(dept, memberCount);
    }

    @Transactional
    public DepartmentDto createDepartment(CreateDepartmentRequest request, UUID orgId, User currentUser) {
        if (departmentRepository.existsByNameAndOrganizationId(request.getName(), orgId)) {
            throw new BadRequestException("Department with name '" + request.getName() + "' already exists");
        }

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        User head = null;
        if (request.getHeadId() != null) {
            head = userRepository.findById(request.getHeadId())
                    .filter(u -> u.getOrganization().getId().equals(orgId))
                    .orElseThrow(() -> new ResourceNotFoundException("Department head user not found"));
        }

        Department dept = Department.builder()
                .organization(org)
                .name(request.getName())
                .description(request.getDescription())
                .head(head)
                .build();

        dept = departmentRepository.save(dept);

        activityLogService.logActivity(org, currentUser, "DEPARTMENT", dept.getId(), "DEPARTMENT_CREATED",
                "Created department: " + dept.getName());

        return DepartmentDto.fromEntity(dept, 0);
    }

    @Transactional
    public DepartmentDto updateDepartment(UUID id, CreateDepartmentRequest request, UUID orgId, User currentUser) {
        Department dept = departmentRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        if (!dept.getName().equalsIgnoreCase(request.getName())
                && departmentRepository.existsByNameAndOrganizationId(request.getName(), orgId)) {
            throw new BadRequestException("Department with name '" + request.getName() + "' already exists");
        }

        dept.setName(request.getName());
        dept.setDescription(request.getDescription());

        if (request.getHeadId() != null) {
            User head = userRepository.findById(request.getHeadId())
                    .filter(u -> u.getOrganization().getId().equals(orgId))
                    .orElseThrow(() -> new ResourceNotFoundException("Department head user not found"));
            dept.setHead(head);
        } else {
            dept.setHead(null);
        }

        dept = departmentRepository.save(dept);

        activityLogService.logActivity(dept.getOrganization(), currentUser, "DEPARTMENT", dept.getId(), "DEPARTMENT_UPDATED",
                "Updated department: " + dept.getName());

        long memberCount = userRepository.findByDepartmentId(dept.getId()).size();
        return DepartmentDto.fromEntity(dept, memberCount);
    }

    @Transactional
    public void deleteDepartment(UUID id, UUID orgId, User currentUser) {
        Department dept = departmentRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        // Unlink users in department
        List<User> users = userRepository.findByDepartmentId(id);
        for (User u : users) {
            u.setDepartment(null);
            userRepository.save(u);
        }

        departmentRepository.delete(dept);

        activityLogService.logActivity(dept.getOrganization(), currentUser, "DEPARTMENT", id, "DEPARTMENT_DELETED",
                "Deleted department: " + dept.getName());
    }
}
