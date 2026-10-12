package com.flowops.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ExceptionContractTest {

    @Test
    void badRequestExceptionUsesBadRequestStatus() {
        assertEquals(HttpStatus.BAD_REQUEST, statusOf(BadRequestException.class));
        assertEquals("bad request", new BadRequestException("bad request").getMessage());
    }

    @Test
    void resourceNotFoundExceptionUsesNotFoundStatus() {
        assertEquals(HttpStatus.NOT_FOUND, statusOf(ResourceNotFoundException.class));
        assertEquals("missing", new ResourceNotFoundException("missing").getMessage());
    }

    @Test
    void unauthorizedExceptionUsesUnauthorizedStatus() {
        assertEquals(HttpStatus.UNAUTHORIZED, statusOf(UnauthorizedException.class));
        assertEquals("unauthorized", new UnauthorizedException("unauthorized").getMessage());
    }

    private static HttpStatus statusOf(Class<? extends RuntimeException> exceptionType) {
        ResponseStatus annotation = exceptionType.getAnnotation(ResponseStatus.class);
        return annotation != null ? annotation.value() : null;
    }
}
