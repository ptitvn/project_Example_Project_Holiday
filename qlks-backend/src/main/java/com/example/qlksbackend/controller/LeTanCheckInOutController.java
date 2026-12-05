package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.DatPhongDichVuItemResponse;
import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.HoaDonResponse;
import com.example.qlksbackend.dto.ThemDichVuRequest;
import com.example.qlksbackend.dto.CheckOutSummaryResponse;
import com.example.qlksbackend.dto.ConfirmCheckOutRequest;
import com.example.qlksbackend.dto.HoaDonChiTietResponse;
import com.example.qlksbackend.service.HoaDonService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Check-in / Check-out / Hoa don - chi Le tan/Admin (SecurityConfig: /api/le-tan/** hasAnyRole).
 * (Task Breakdown - Ngay 7)
 */
@RestController
@RequestMapping("/api/le-tan/dat-phong")
@RequiredArgsConstructor
public class LeTanCheckInOutController {

    private final HoaDonService hoaDonService;

    @PutMapping("/{maDatPhong}/check-in")
    public ApiResponse<DatPhongResponse> checkIn(@PathVariable Long maDatPhong) {
        return ApiResponse.ok("Check-in thanh cong!", "MSG01", hoaDonService.checkIn(maDatPhong));
    }

    @PostMapping("/{maDatPhong}/dich-vu")
    public ApiResponse<Void> themDichVu(@PathVariable Long maDatPhong, @Valid @RequestBody ThemDichVuRequest req) {
        hoaDonService.themDichVu(maDatPhong, req);
        return ApiResponse.ok("Da ghi nhan dich vu su dung.", "MSG01", null);
    }

    @GetMapping("/{maDatPhong}/dich-vu")
    public ApiResponse<List<DatPhongDichVuItemResponse>> danhSachDichVuDaDung(@PathVariable Long maDatPhong) {
        return ApiResponse.ok(hoaDonService.danhSachDichVuDaDung(maDatPhong));
    }

    @DeleteMapping("/{maDatPhong}/dich-vu/{maDPDV}")
    public ApiResponse<Void> xoaDichVuDaDung(@PathVariable Long maDatPhong, @PathVariable Long maDPDV) {
        hoaDonService.xoaDichVuDaDung(maDatPhong, maDPDV);
        return ApiResponse.ok("Da xoa dich vu khoi phong.", "MSG01", null);
    }

    @PutMapping("/{maDatPhong}/check-out")
    public ApiResponse<HoaDonResponse> checkOut(@PathVariable Long maDatPhong) {
        return ApiResponse.ok("Check-out thanh cong! Da lap hoa don.", "MSG01", hoaDonService.checkOut(maDatPhong));
    }

    /** Xem truoc so tien phai thanh toan, dung de hien thi Modal Quyet toan truoc khi xac nhan. */
    @GetMapping("/{maDatPhong}/check-out-summary")
    public ApiResponse<CheckOutSummaryResponse> checkOutSummary(@PathVariable Long maDatPhong) {
        return ApiResponse.ok(hoaDonService.tinhQuyetToanTamTinh(maDatPhong));
    }

    /** Xac nhan Quyet toan/Check-out: chon hinh thuc thanh toan + chiet khau, lap Hoa don day du. */
    @PostMapping("/{maDatPhong}/confirm-check-out")
    public ApiResponse<HoaDonChiTietResponse> confirmCheckOut(@PathVariable Long maDatPhong,
                                                              @Valid @RequestBody ConfirmCheckOutRequest req) {
        return ApiResponse.ok("Quyet toan thanh cong! Da lap hoa don.", "MSG01",
                hoaDonService.xacNhanCheckOut(maDatPhong, req));
    }

    @GetMapping("/{maDatPhong}/hoa-don")
    public ApiResponse<HoaDonResponse> xemHoaDon(@PathVariable Long maDatPhong) {
        return ApiResponse.ok(hoaDonService.layHoaDonTheoDatPhong(maDatPhong));
    }

    @GetMapping("/{maDatPhong}/hoa-don-chi-tiet")
    public ApiResponse<HoaDonChiTietResponse> xemHoaDonChiTiet(@PathVariable Long maDatPhong) {
        return ApiResponse.ok(hoaDonService.layHoaDonChiTietTheoDatPhong(maDatPhong));
    }
}
