package com.flowops.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

import java.util.Map;
import java.util.NoSuchElementException;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void accessDeniedReturns403Forbidden() {
        ResponseEntity<Map<String, Object>> res = handler.handleAccessDenied(new AccessDeniedException("Denied"));
        assertEquals(HttpStatus.FORBIDDEN, res.getStatusCode());
        assertEquals(403, res.getBody().get("status"));
    }

    @Test
    void noSuchElementReturns404NotFound() {
        ResponseEntity<Map<String, Object>> res = handler.handleNoSuchElement(new NoSuchElementException("Missing"));
        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
        assertEquals(404, res.getBody().get("status"));
    }

    @Test
    void malformedRequestReturns400BadRequest() {
        ResponseEntity<Map<String, Object>> res = handler.handleMalformedRequest(new IllegalArgumentException("Bad"));
        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertEquals(400, res.getBody().get("status"));
    }
}
