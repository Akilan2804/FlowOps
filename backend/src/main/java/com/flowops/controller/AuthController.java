package com.flowops.controller;

import com.flowops.dto.AuthSyncRequest;
import com.flowops.dto.UserDto;
import com.flowops.security.UserPrincipal;
import com.flowops.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flowops.dto.LoginRequest;
import com.flowops.security.JwtTokenProvider;
import com.flowops.repository.UserRepository;
import com.flowops.entity.User;
import java.util.Map;
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    @PostMapping("/sync")
    public ResponseEntity<UserDto> syncUser(@RequestBody AuthSyncRequest request) {
        UserDto user = authService.syncUser(request);
        return ResponseEntity.ok(user);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new com.flowops.exception.ResourceNotFoundException("User not found"));
        
        // In a real implementation with passwords, you would verify the password here
        String token = tokenProvider.generateToken(user.getId(), user.getEmail());
        
        return ResponseEntity.ok(Map.of("token", token));
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        UserDto user = authService.getCurrentUser(userPrincipal.getId());
        return ResponseEntity.ok(user);
    }
}
