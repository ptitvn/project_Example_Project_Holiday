package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.*;
import com.example.qlksbackend.service.DanhGiaService;
import com.example.qlksbackend.service.DichVuService;
import com.example.qlksbackend.service.KhuyenMaiService;
import com.example.qlksbackend.service.VanHanhNangCaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Cac nghiep vu van hanh nang cao danh cho Le tan & Admin (/api/le-tan/**):
 * - Danh muc dich vu de goi/them cho phong dang o
 * - Tong quan van hanh thoi gian thuc
 * - Danh ba khach hang CRM & lich su luu tru
 * - Quan ly & phan hoi danh gia cua khach
 * - Tra cuu / ap ma khuyen mai khi quyet toan
 */
@RestController
@RequestMapping("/api/le-tan")
@RequiredArgsConstructor
public class LeTanNangCaoController {

    private final DichVuService dichVuService;
    private final VanHanhNangCaoService vanHanhNangCaoService;
    private final DanhGiaService danhGiaService;
    private final KhuyenMaiService khuyenMaiService;

    @GetMapping("/dich-vu")
    public ApiResponse<List<DichVuResponse>> danhSachDichVu() {
        return ApiResponse.ok(dichVuService.danhSach());
    }

    @GetMapping("/tong-quan")
    public ApiResponse<TongQuanVanHanhResponse> tongQuanVanHanh() {
        return ApiResponse.ok(vanHanhNangCaoService.layTongQuanVanHanh());
    }

    @GetMapping("/khach-hang")
    public ApiResponse<List<KhachHangCrmResponse>> danhBaKhachHang() {
        return ApiResponse.ok(vanHanhNangCaoService.danhBaKhachHang());
    }

    @GetMapping("/khach-hang/lich-su")
    public ApiResponse<List<DatPhongResponse>> lichSuKhachHang(
            @RequestParam(required = false) Long maKH,
            @RequestParam(required = false) String soDienThoai) {
        return ApiResponse.ok(vanHanhNangCaoService.lichSuDatPhongTheoKhach(maKH, soDienThoai));
    }

    @GetMapping("/danh-gia")
    public ApiResponse<TongQuanDanhGiaResponse> danhSachDanhGia() {
        return ApiResponse.ok(danhGiaService.layTongQuanDanhGia());
    }

    @PutMapping("/danh-gia/{maDG}/phan-hoi")
    public ApiResponse<DanhGiaChiTietResponse> phanHoiDanhGia(
            @PathVariable Long maDG,
            @Valid @RequestBody PhanHoiDanhGiaRequest req) {
        return ApiResponse.ok("Da luu phan hoi danh gia.", "MSG01",
                danhGiaService.phanHoiDanhGia(maDG, req.getPhanHoi()));
    }

    @GetMapping("/khuyen-mai/active")
    public ApiResponse<List<KhuyenMaiResponse>> danhSachKhuyenMaiActive() {
        return ApiResponse.ok(khuyenMaiService.danhSachDangHieuLuc());
    }

    @GetMapping("/khuyen-mai/kiem-tra")
    public ApiResponse<ApDungKhuyenMaiResponse> kiemTraKhuyenMai(
            @RequestParam String code,
            @RequestParam BigDecimal tongTien) {
        return ApiResponse.ok("Ap dung ma khuyen mai thanh cong!", "MSG01",
                khuyenMaiService.kiemTraVaTinhGiam(code, tongTien));
    }
}
