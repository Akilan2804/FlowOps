package com.flowops.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtParserBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.LocatorAdapter;
import io.jsonwebtoken.JwsHeader;
import io.jsonwebtoken.security.Jwk;
import io.jsonwebtoken.security.JwkSet;
import io.jsonwebtoken.security.Jwks;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Duration;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class JwtTokenProvider {

    private static final Logger log = LoggerFactory.getLogger(JwtTokenProvider.class);
    private static final long JWKS_CACHE_TTL_MS = 10 * 60 * 1000L;

    @Value("${jwt.secret:your-supabase-jwt-secret-key-must-be-at-least-32-characters-long}")
    private String jwtSecret;

    @Value("${supabase.url:}")
    private String supabaseUrl;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    private final Map<String, Key> jwksCache = new ConcurrentHashMap<>();
    private volatile long jwksFetchedAt = 0L;

    private SecretKey getSigningKey() {
        try {
            // Supabase JWT secrets are base64-encoded — decode them first
            byte[] keyBytes = Base64.getDecoder().decode(jwtSecret);
            return Keys.hmacShaKeyFor(keyBytes);
        } catch (IllegalArgumentException e) {
            // Fallback: use raw bytes if not valid base64
            byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
            return Keys.hmacShaKeyFor(keyBytes);
        }
    }

    private Key resolveVerificationKey(JwsHeader header) {
        String alg = header.getAlgorithm();
        if (alg != null && alg.startsWith("HS")) {
            return getSigningKey();
        }
        String kid = header.getKeyId();
        if (kid != null && isSupabaseConfigured()) {
            Key key = getJwksKey(kid);
            if (key != null) {
                return key;
            }
        }
        return getSigningKey();
    }

    private boolean isSupabaseConfigured() {
        return supabaseUrl != null
                && !supabaseUrl.isBlank()
                && !supabaseUrl.contains("your-project.supabase.co");
    }

    private Key getJwksKey(String kid) {
        long now = System.currentTimeMillis();
        if (jwksCache.isEmpty() || (now - jwksFetchedAt) > JWKS_CACHE_TTL_MS || !jwksCache.containsKey(kid)) {
            refreshJwks();
        }
        return jwksCache.get(kid);
    }

    private synchronized void refreshJwks() {
        try {
            String jwksEndpoint = supabaseUrl.replaceAll("/+$", "") + "/auth/v1/.well-known/jwks.json";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(jwksEndpoint))
                    .timeout(Duration.ofSeconds(5))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200 && response.body() != null) {
                JwkSet jwkSet = Jwks.setParser().build().parse(response.body());
                jwksCache.clear();
                for (Jwk<?> jwk : jwkSet.getKeys()) {
                    if (jwk.getId() != null) {
                        jwksCache.put(jwk.getId(), jwk.toKey());
                    }
                }
                jwksFetchedAt = System.currentTimeMillis();
            }
        } catch (Exception e) {
            log.warn("Failed to fetch Supabase JWKS keys: {}", e.getMessage());
        }
    }

    public Claims getClaimsFromToken(String token) {
        JwtParserBuilder builder = Jwts.parser();
        builder.keyLocator(new LocatorAdapter<Key>() {
            @Override
            public Key locate(JwsHeader header) {
                return resolveVerificationKey(header);
            }
        });
        return builder.build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public UUID getUserIdFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        return UUID.fromString(claims.getSubject());
    }

    public boolean validateToken(String token) {
        try {
            getClaimsFromToken(token);
            return true;
        } catch (Exception e) {
            log.debug("Token validation failed: {} - {}", e.getClass().getSimpleName(), e.getMessage());
            return false;
        }
    }

    public String generateToken(UUID userId, String email) {
        return Jwts.builder()
                .subject(userId.toString())
                .claim("email", email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 86400000)) // 1 day
                .signWith(getSigningKey())
                .compact();
    }
}
