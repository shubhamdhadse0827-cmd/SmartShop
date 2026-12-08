package com.smartshop.exception;

import org.springframework.http.HttpStatus;

public class ResourceNotFoundEx extends RuntimeException {
    public ResourceNotFoundEx(String message) {
        super(message);
    }

    public ResourceNotFoundEx(HttpStatus status, String message) {
        super(message);
    }
}
