package com.smartshop.exception;

public class DuplicateResourceEx extends RuntimeException {
    public DuplicateResourceEx(String message) {
        super(message);
    }
}
