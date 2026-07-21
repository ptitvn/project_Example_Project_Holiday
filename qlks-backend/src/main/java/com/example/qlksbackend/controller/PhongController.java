package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.service.PhongService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * API cong khai cho Khach hang xem/tim phong - QL04 (QLKS_SRS.docx).
 * SecurityConfig da permitAll cho /api/phong/tim-kiem/** va /api/phong/xem/**.
 * (Task Breakdown - Ngay 4, dong 13).
 */
@RestController
@RequestMapping("/api/phong")
@RequiredArgsConstructor
public class PhongController {

    private final PhongService phongService;

    /** Khach hang xem danh sach phong con trong (mac dinh chi hien TRONG). */
    @GetMapping("/xem")
    public ApiResponse<List<PhongResponse>> xemPhongTrong() {
        return ApiResponse.ok(phongService.timKiem(null, TrangThaiPhong.TRONG));
    }

    /** Tim kiem theo so phong (tuong doi) hoac trang thai. */
    @GetMapping("/tim-kiem")
    public ApiResponse<List<PhongResponse>> timKiem(
            @RequestParam(required = false) String soPhong,
            @RequestParam(required = false) TrangThaiPhong trangThai) {
        return ApiResponse.ok(phongService.timKiem(soPhong, trangThai));
    }
}
