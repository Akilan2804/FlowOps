package com.flowops.controller;

import com.flowops.dto.CreateDepartmentRequest;
import com.flowops.dto.DepartmentDto;
import com.flowops.entity.User;
import com.flowops.exception.ResourceNotFoundException;
import com.flowops.repository.UserRepository;
import com.flowops.security.UserPrincipal;
import com.flowops.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<DepartmentDto>> getDepartments(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<DepartmentDto> list = departmentService.getDepartments(userPrincipal.getOrgId());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DepartmentDto> getDepartment(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        DepartmentDto dept = departmentService.getDepartment(id, userPrincipal.getOrgId());
        return ResponseEntity.ok(dept);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DepartmentDto> createDepartment(
            @Valid @RequestBody CreateDepartmentRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        DepartmentDto dept = departmentService.createDepartment(request, userPrincipal.getOrgId(), currentUser);
        return ResponseEntity.ok(dept);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DepartmentDto> updateDepartment(
            @PathVariable UUID id,
            @Valid @RequestBody CreateDepartmentRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        DepartmentDto dept = departmentService.updateDepartment(id, request, userPrincipal.getOrgId(), currentUser);
        return ResponseEntity.ok(dept);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        User currentUser = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        departmentService.deleteDepartment(id, userPrincipal.getOrgId(), currentUser);
        return ResponseEntity.noContent().build();
    }
}
