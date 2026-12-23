package com.smartshop.exception;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
    
    // Duplicate email during signup
    @ExceptionHandler(DuplicateResourceEx.class)
    public ResponseEntity<Map<String, String>> handleDuplicateResource(DuplicateResourceEx ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(
            Map.of("message", "Account already exists with this email!"));
    }

    // Invalid login credentials 
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, String>> handleBadCredentials(BadCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
            Map.of("message", "Invalid email or password."));
    }
}
