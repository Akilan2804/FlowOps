package com.flowops.security;

import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private static final String SECRET = "test-secret-key-that-is-at-least-32-characters-long";

    private JwtTokenProvider provider;

    @BeforeEach
    void setUp() throws Exception {
        provider = new JwtTokenProvider();
        Field secret = JwtTokenProvider.class.getDeclaredField("jwtSecret");
        secret.setAccessible(true);
        secret.set(provider, SECRET);
    }

    @Test
    void generateTokenContainsUserSubjectAndEmail() {
        UUID userId = UUID.randomUUID();

        String token = provider.generateToken(userId, "user@example.com");
        Claims claims = provider.getClaimsFromToken(token);

        assertEquals(userId.toString(), claims.getSubject());
        assertEquals("user@example.com", claims.get("email", String.class));
        assertNotNull(claims.getIssuedAt());
        assertNotNull(claims.getExpiration());
        assertTrue(claims.getExpiration().after(claims.getIssuedAt()));
    }

    @Test
    void validTokenIsAcceptedAndUserIdIsExtracted() {
        UUID userId = UUID.randomUUID();
        String token = provider.generateToken(userId, "user@example.com");

        assertTrue(provider.validateToken(token));
        assertEquals(userId, provider.getUserIdFromToken(token));
    }

    @Test
    void malformedOrTamperedTokenIsRejected() {
        UUID userId = UUID.randomUUID();
        String token = provider.generateToken(userId, "user@example.com");

        assertFalse(provider.validateToken("not-a-jwt"));
        assertFalse(provider.validateToken(token + "tampered"));
    }
}
