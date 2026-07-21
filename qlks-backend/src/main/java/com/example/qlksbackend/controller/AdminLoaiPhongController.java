package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.LoaiPhongRequest;
import com.example.qlksbackend.dto.LoaiPhongResponse;
import com.example.qlksbackend.service.LoaiPhongService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** QL12 - Quan ly Loai phong (chi Admin). */
@RestController
@RequestMapping("/api/admin/loai-phong")
@RequiredArgsConstructor
public class AdminLoaiPhongController {

    private final LoaiPhongService loaiPhongService;

    @GetMapping
    public ApiResponse<List<LoaiPhongResponse>> danhSach() {
        return ApiResponse.ok(loaiPhongService.danhSach());
    }

    @PostMapping
    public ApiResponse<LoaiPhongResponse> tao(@Valid @RequestBody LoaiPhongRequest req) {
        return ApiResponse.ok("Tao loai phong thanh cong!", "MSG01", loaiPhongService.tao(req));
    }

    @PutMapping("/{maLoaiPhong}")
    public ApiResponse<LoaiPhongResponse> sua(@PathVariable Long maLoaiPhong, @Valid @RequestBody LoaiPhongRequest req) {
        return ApiResponse.ok("Cap nhat loai phong thanh cong!", "MSG01", loaiPhongService.sua(maLoaiPhong, req));
    }

    @DeleteMapping("/{maLoaiPhong}")
    public ApiResponse<Void> xoa(@PathVariable Long maLoaiPhong) {
        loaiPhongService.xoa(maLoaiPhong);
        return ApiResponse.ok("Xoa loai phong thanh cong!", "MSG01", null);
    }
}
