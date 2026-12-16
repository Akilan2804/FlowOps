package com.flowops.controller;

import com.flowops.dto.AuthSyncRequest;
import com.flowops.dto.UserDto;
import com.flowops.exception.UnauthorizedException;
import com.flowops.security.JwtTokenProvider;
import com.flowops.security.UserPrincipal;
import com.flowops.service.AuthService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider tokenProvider;

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP"));
    }

    @PostMapping("/sync")
    public ResponseEntity<UserDto> syncUser(
            @Valid @RequestBody AuthSyncRequest request,
            HttpServletRequest httpRequest) {
        String bearer = httpRequest.getHeader("Authorization");
        if (!StringUtils.hasText(bearer) || !bearer.startsWith("Bearer ")) {
            throw new UnauthorizedException("Missing authentication token");
        }

        String token = bearer.substring(7);
        if (!tokenProvider.validateToken(token)) {
            throw new UnauthorizedException("Invalid authentication token");
        }

        Claims claims = tokenProvider.getClaimsFromToken(token);
        if (claims.getSubject() == null || !claims.getSubject().equals(request.getId().toString())) {
            throw new UnauthorizedException("Token subject does not match user ID");
        }

        UserDto user = authService.syncUser(request);
        return ResponseEntity.ok(user);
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
