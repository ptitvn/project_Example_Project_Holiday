package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.DanhGiaRequest;
import com.example.qlksbackend.dto.DanhGiaResponse;
import com.example.qlksbackend.service.DanhGiaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Danh gia dich vu - chi Khach hang (SecurityConfig: /api/khach-hang/** hasRole KHACHHANG).
 * (Task Breakdown - Ngay 7)
 */
@RestController
@RequestMapping("/api/khach-hang/danh-gia")
@RequiredArgsConstructor
public class KhachHangDanhGiaController {

    private final DanhGiaService danhGiaService;

    @PostMapping("/{maDatPhong}")
    public ApiResponse<DanhGiaResponse> guiDanhGia(
            @PathVariable Long maDatPhong,
            @Valid @RequestBody DanhGiaRequest req,
            Authentication authentication) {
        DanhGiaResponse res = danhGiaService.guiDanhGia(authentication.getName(), maDatPhong, req);
        return ApiResponse.ok("Cam on ban da danh gia!", "MSG01", res);
    }

    /** Danh sach ma dat phong da duoc khach hang dang nhap danh gia - de FE loc khoi form danh gia. */
    @GetMapping("/da-danh-gia")
    public ApiResponse<List<Long>> danhSachDaDanhGia(Authentication authentication) {
        List<Long> res = danhGiaService.danhSachMaDatPhongDaDanhGia(authentication.getName());
        return ApiResponse.ok(res);
    }
}
