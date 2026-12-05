package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.KhuyenMaiRequest;
import com.example.qlksbackend.dto.KhuyenMaiResponse;
import com.example.qlksbackend.service.KhuyenMaiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Quan ly Ma khuyen mai / Voucher danh cho Admin (/api/admin/khuyen-mai).
 */
@RestController
@RequestMapping("/api/admin/khuyen-mai")
@RequiredArgsConstructor
public class AdminKhuyenMaiController {

    private final KhuyenMaiService khuyenMaiService;

    @GetMapping
    public ApiResponse<List<KhuyenMaiResponse>> danhSach() {
        return ApiResponse.ok(khuyenMaiService.danhSachTatCa());
    }

    @PostMapping
    public ApiResponse<KhuyenMaiResponse> tao(@Valid @RequestBody KhuyenMaiRequest req) {
        return ApiResponse.ok("Tao ma khuyen mai thanh cong!", "MSG01", khuyenMaiService.tao(req));
    }

    @PutMapping("/{maKM}")
    public ApiResponse<KhuyenMaiResponse> sua(@PathVariable Long maKM, @Valid @RequestBody KhuyenMaiRequest req) {
        return ApiResponse.ok("Cap nhat ma khuyen mai thanh cong!", "MSG01", khuyenMaiService.sua(maKM, req));
    }

    @PutMapping("/{maKM}/toggle")
    public ApiResponse<KhuyenMaiResponse> doiTrangThai(@PathVariable Long maKM) {
        return ApiResponse.ok("Da cap nhat trang thai ma khuyen mai.", "MSG01", khuyenMaiService.doiTrangThai(maKM));
    }

    @DeleteMapping("/{maKM}")
    public ApiResponse<Void> xoa(@PathVariable Long maKM) {
        khuyenMaiService.xoa(maKM);
        return ApiResponse.ok("Da xoa ma khuyen mai.", "MSG01", null);
    }
}
