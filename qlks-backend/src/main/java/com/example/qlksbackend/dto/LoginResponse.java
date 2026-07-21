package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String tenDangNhap;
    private Role vaiTro;
    private long expiresInMs;
}
