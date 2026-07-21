package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LoginRequest {

    @NotBlank(message = "Ten dang nhap khong duoc de trong")
    private String tenDangNhap;

    @NotBlank(message = "Mat khau khong duoc de trong")
    private String matKhau;
}
