package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.CreateNhanVienRequest;
import com.example.qlksbackend.dto.DoanhThuResponse;
import com.example.qlksbackend.dto.HoaDonAdminResponse;
import com.example.qlksbackend.dto.NhanVienResponse;
import com.example.qlksbackend.dto.RevenueGrowthResponse;
import com.example.qlksbackend.dto.RevenueStatsResponse;
import com.example.qlksbackend.dto.UpdateNhanVienRequest;
import com.example.qlksbackend.service.AdminService;
import com.example.qlksbackend.service.HoaDonService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * API rieng cho Admin. SecurityConfig da gioi han /api/admin/** chi ADMIN goi duoc.
 * QL16 - Quan ly nhan vien (Task Breakdown - Ngay 2, dong 4: tao/sua/khoa/xoa).
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final HoaDonService hoaDonService;

    @GetMapping("/nhan-vien")
    public ApiResponse<List<NhanVienResponse>> danhSachNhanVien() {
        return ApiResponse.ok(adminService.listNhanVien());
    }

    @GetMapping("/doanh-thu")
    public ApiResponse<DoanhThuResponse> thongKeDoanhThu(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return ApiResponse.ok(hoaDonService.tinhDoanhThu(tuNgay, denNgay));
    }

    /** Trang Bao cao doanh thu (Admin) - danh sach hoa don theo khoang thoi gian. */
    @GetMapping("/hoa-don")
    public ApiResponse<List<HoaDonAdminResponse>> danhSachHoaDon(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return ApiResponse.ok(hoaDonService.layDanhSachHoaDonAdmin(tuNgay, denNgay));
    }

    /** Trang Bao cao doanh thu (Admin) - cac the metric tong hop. */
    @GetMapping("/revenue-stats")
    public ApiResponse<RevenueStatsResponse> revenueStats(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return ApiResponse.ok(hoaDonService.layThongKeDoanhThuAdmin(tuNgay, denNgay));
    }

    /** Dashboard tong quan (Admin) - khoi "Tang truong Doanh thu" 7 ngay gan nhat. */
    @GetMapping("/revenue-growth")
    public ApiResponse<RevenueGrowthResponse> revenueGrowth() {
        return ApiResponse.ok(hoaDonService.layTangTruongDoanhThu7Ngay());
    }

    @PostMapping("/nhan-vien")
    public ApiResponse<NhanVienResponse> createNhanVien(@Valid @RequestBody CreateNhanVienRequest req) {
        NhanVienResponse nv = adminService.createNhanVien(req);
        return ApiResponse.ok("Tao tai khoan nhan vien thanh cong!", "MSG01", nv);
    }

    @PutMapping("/nhan-vien/{maNV}")
    public ApiResponse<NhanVienResponse> updateNhanVien(@PathVariable Long maNV,
                                                        @Valid @RequestBody UpdateNhanVienRequest req) {
        NhanVienResponse nv = adminService.updateNhanVien(maNV, req);
        return ApiResponse.ok("Cap nhat thong tin nhan vien thanh cong!", "MSG01", nv);
    }

    @PutMapping("/nhan-vien/{maNV}/khoa")
    public ApiResponse<NhanVienResponse> lockNhanVien(@PathVariable Long maNV) {
        NhanVienResponse nv = adminService.lockNhanVien(maNV);
        return ApiResponse.ok("Da khoa tai khoan nhan vien.", "MSG01", nv);
    }

    @PutMapping("/nhan-vien/{maNV}/mo-khoa")
    public ApiResponse<NhanVienResponse> unlockNhanVien(@PathVariable Long maNV) {
        NhanVienResponse nv = adminService.unlockNhanVien(maNV);
        return ApiResponse.ok("Da mo khoa tai khoan nhan vien.", "MSG01", nv);
    }

    @DeleteMapping("/nhan-vien/{maNV}")
    public ApiResponse<Void> deleteNhanVien(@PathVariable Long maNV) {
        adminService.deleteNhanVien(maNV);
        return ApiResponse.ok("Xoa nhan vien thanh cong!", "MSG01", null);
    }
}
