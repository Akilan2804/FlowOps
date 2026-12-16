package com.flowops.controller;

import com.flowops.dto.AuthSyncRequest;
import com.flowops.dto.UserDto;
import com.flowops.entity.User;
import com.flowops.exception.UnauthorizedException;
import com.flowops.security.JwtTokenProvider;
import com.flowops.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.lang.reflect.Field;
import java.lang.reflect.Proxy;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class AuthControllerTest {

    private JwtTokenProvider tokenProvider;
    private AuthController controller;
    private UserDto stubResult;

    @BeforeEach
    void setUp() throws Exception {
        tokenProvider = new JwtTokenProvider();
        Field secret = JwtTokenProvider.class.getDeclaredField("jwtSecret");
        secret.setAccessible(true);
        secret.set(tokenProvider, "test-secret-key-that-is-at-least-32-characters-long");

        AuthService stubAuthService = new AuthService(null, null, null, null) {
            @Override
            public UserDto syncUser(AuthSyncRequest request) {
                return stubResult;
            }
        };
        controller = new AuthController(stubAuthService, tokenProvider);
    }

    private static HttpServletRequest requestWithAuthHeader(String authHeader) {
        return (HttpServletRequest) Proxy.newProxyInstance(
                HttpServletRequest.class.getClassLoader(),
                new Class<?>[]{HttpServletRequest.class},
                (proxy, method, args) -> {
                    if ("getHeader".equals(method.getName()) && args != null && args.length == 1
                            && "Authorization".equals(args[0])) {
                        return authHeader;
                    }
                    return null;
                });
    }

    @Test
    void healthReturnsUp() {
        ResponseEntity<Map<String, String>> res = controller.health();
        assertEquals("UP", res.getBody().get("status"));
    }

    @Test
    void syncUserRejectsMissingToken() {
        AuthSyncRequest req = new AuthSyncRequest();
        req.setId(UUID.randomUUID());
        req.setEmail("a@b.com");

        assertThrows(UnauthorizedException.class, () -> controller.syncUser(req, requestWithAuthHeader(null)));
    }

    @Test
    void syncUserRejectsMismatchedSubject() {
        UUID tokenUser = UUID.randomUUID();
        UUID requestUser = UUID.randomUUID();
        String token = tokenProvider.generateToken(tokenUser, "a@b.com");

        AuthSyncRequest req = new AuthSyncRequest();
        req.setId(requestUser);
        req.setEmail("a@b.com");

        assertThrows(UnauthorizedException.class,
                () -> controller.syncUser(req, requestWithAuthHeader("Bearer " + token)));
    }

    @Test
    void syncUserSucceedsWithMatchingToken() {
        UUID userId = UUID.randomUUID();
        String token = tokenProvider.generateToken(userId, "a@b.com");

        AuthSyncRequest req = new AuthSyncRequest();
        req.setId(userId);
        req.setEmail("a@b.com");

        stubResult = UserDto.builder().id(userId).email("a@b.com").role(User.Role.EMPLOYEE).build();

        ResponseEntity<UserDto> res = controller.syncUser(req, requestWithAuthHeader("Bearer " + token));
        assertEquals(userId, res.getBody().getId());
    }
}
