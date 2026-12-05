package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.dto.SoDoPhongResponse;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.service.PhongService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * So do phong truc quan (Room Matrix) - danh cho Le tan/Admin.
 * SecurityConfig da gioi han /api/le-tan/** cho hasAnyRole("LETAN","ADMIN").
 * (Task Breakdown - Ngay 5: API lay trang thai toan bo phong theo tang)
 */
@RestController
@RequestMapping("/api/le-tan/phong")
@RequiredArgsConstructor
public class LeTanPhongController {

    private final PhongService phongService;

    /** Tra ve toan bo Phong da nhom theo tang, phuc vu ve So do phong truc quan. */
    @GetMapping
    public ApiResponse<SoDoPhongResponse> soDoPhong() {
        return ApiResponse.ok(phongService.soDoPhongTheoTang());
    }

    /** Le tan danh dau phong "Dang don" da don xong -> chuyen ve "Trong". */
    @PutMapping("/{maPhong}/don-xong")
    public ApiResponse<PhongResponse> danDonXongPhong(@PathVariable Long maPhong) {
        return ApiResponse.ok("Da danh dau phong don xong, san sang cho khach moi!", "MSG01",
                phongService.danhDauDonXong(maPhong));
    }

    /** Le tan chuyen trang thai buong phong (TRONG <-> DANG_DON). */
    @PutMapping("/{maPhong}/trang-thai")
    public ApiResponse<PhongResponse> chuyenTrangThai(@PathVariable Long maPhong,
                                                      @RequestParam TrangThaiPhong trangThai) {
        return ApiResponse.ok("Da cap nhat trang thai buong phong.", "MSG01",
                phongService.chuyenTrangThaiBuongPhong(maPhong, trangThai));
    }
}
