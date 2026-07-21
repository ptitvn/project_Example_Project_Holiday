package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.DichVuRequest;
import com.example.qlksbackend.dto.DichVuResponse;
import com.example.qlksbackend.service.DichVuService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** QL15 - Quan ly Dich vu di kem (chi Admin) (Task Breakdown - Ngay 4, dong 16). */
@RestController
@RequestMapping("/api/admin/dich-vu")
@RequiredArgsConstructor
public class AdminDichVuController {

    private final DichVuService dichVuService;

    @GetMapping
    public ApiResponse<List<DichVuResponse>> danhSach() {
        return ApiResponse.ok(dichVuService.danhSach());
    }

    @PostMapping
    public ApiResponse<DichVuResponse> tao(@Valid @RequestBody DichVuRequest req) {
        return ApiResponse.ok("Tao dich vu thanh cong!", "MSG01", dichVuService.tao(req));
    }

    @PutMapping("/{maDV}")
    public ApiResponse<DichVuResponse> sua(@PathVariable Long maDV, @Valid @RequestBody DichVuRequest req) {
        return ApiResponse.ok("Cap nhat dich vu thanh cong!", "MSG01", dichVuService.sua(maDV, req));
    }

    @DeleteMapping("/{maDV}")
    public ApiResponse<Void> xoa(@PathVariable Long maDV) {
        dichVuService.xoa(maDV);
        return ApiResponse.ok("Xoa dich vu thanh cong!", "MSG01", null);
    }
}
