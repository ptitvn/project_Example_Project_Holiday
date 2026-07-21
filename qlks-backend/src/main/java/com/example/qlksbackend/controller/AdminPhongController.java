package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.PhongRequest;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.service.PhongService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** QL13 - Quan ly Phong (chi Admin). Ho tro bo loc qua query param (Ngay 4, dong 14). */
@RestController
@RequestMapping("/api/admin/phong")
@RequiredArgsConstructor
public class AdminPhongController {

    private final PhongService phongService;

    @GetMapping
    public ApiResponse<List<PhongResponse>> danhSach(
            @RequestParam(required = false) String soPhong,
            @RequestParam(required = false) TrangThaiPhong trangThai) {
        if (soPhong == null && trangThai == null) {
            return ApiResponse.ok(phongService.danhSach());
        }
        return ApiResponse.ok(phongService.timKiem(soPhong, trangThai));
    }

    @PostMapping
    public ApiResponse<PhongResponse> tao(@Valid @RequestBody PhongRequest req) {
        return ApiResponse.ok("Tao phong thanh cong!", "MSG01", phongService.tao(req));
    }

    @PutMapping("/{maPhong}")
    public ApiResponse<PhongResponse> sua(@PathVariable Long maPhong, @Valid @RequestBody PhongRequest req) {
        return ApiResponse.ok("Cap nhat phong thanh cong!", "MSG01", phongService.sua(maPhong, req));
    }

    @PutMapping("/{maPhong}/trang-thai")
    public ApiResponse<PhongResponse> doiTrangThai(@PathVariable Long maPhong,
                                                   @RequestParam TrangThaiPhong trangThai) {
        return ApiResponse.ok("Cap nhat trang thai phong thanh cong!", "MSG01",
                phongService.doiTrangThai(maPhong, trangThai));
    }

    @DeleteMapping("/{maPhong}")
    public ApiResponse<Void> xoa(@PathVariable Long maPhong) {
        phongService.xoa(maPhong);
        return ApiResponse.ok("Xoa phong thanh cong!", "MSG01", null);
    }
}
