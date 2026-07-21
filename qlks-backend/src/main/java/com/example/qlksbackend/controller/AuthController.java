package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.ChangePasswordRequest;
import com.example.qlksbackend.dto.LoginRequest;
import com.example.qlksbackend.dto.LoginResponse;
import com.example.qlksbackend.dto.ProfileResponse;
import com.example.qlksbackend.dto.RegisterRequest;
import com.example.qlksbackend.dto.UpdateProfileRequest;
import com.example.qlksbackend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * API cong khai - tuong ung QL01 (Dang ky) va QL02 (Dang nhap) trong QLKS_SRS.docx.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ApiResponse<Void> register(@Valid @RequestBody RegisterRequest req) {
        authService.register(req);
        return ApiResponse.ok("Dang ky tai khoan thanh cong!", "MSG01", null);
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest req) {
        LoginResponse resp = authService.login(req);
        return ApiResponse.ok("Dang nhap thanh cong!", "MSG01", resp);
    }

    @PutMapping("/doi-mat-khau")
    public ApiResponse<Void> doiMatKhau(Authentication authentication,
                                        @Valid @RequestBody ChangePasswordRequest req) {
        authService.doiMatKhau(authentication.getName(), req);
        return ApiResponse.ok("Doi mat khau thanh cong!", "MSG01", null);
    }

    /** Ho so ca nhan - dung chung ca 3 vai tro (KHACHHANG / LETAN / ADMIN). */
    @GetMapping("/me")
    public ApiResponse<ProfileResponse> hoSoCuaToi(Authentication authentication) {
        return ApiResponse.ok(authService.layThongTinCaNhan(authentication.getName()));
    }

    @PutMapping("/me")
    public ApiResponse<ProfileResponse> capNhatHoSo(Authentication authentication,
                                                     @Valid @RequestBody UpdateProfileRequest req) {
        ProfileResponse resp = authService.capNhatThongTinCaNhan(authentication.getName(), req);
        return ApiResponse.ok("Cap nhat ho so thanh cong!", "MSG01", resp);
    }
}