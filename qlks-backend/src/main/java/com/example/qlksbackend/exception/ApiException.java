package com.example.qlksbackend.exception;

import lombok.Getter;

@Getter
public class ApiException extends RuntimeException {
    private final String code; // MSG02, MSG04, MSG06...

    public ApiException(String message, String code) {
        super(message);
        this.code = code;
    }
}
