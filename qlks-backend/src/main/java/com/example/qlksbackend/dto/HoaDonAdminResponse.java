package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.HinhThucThanhToan;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Hoa don cho man hinh Admin - Bao cao doanh thu (GET /api/admin/hoa-don).
 * Khop 1-1 voi type HoaDon o frontend (src/types/auth.ts) de RevenueReportPage
 * hien thi dung du lieu.
 */
@Getter
@AllArgsConstructor
public class HoaDonAdminResponse {
    private Long maHoaDon;
    private Long maDatPhong;
    private String tenKhach;
    private String soPhong;
    private LocalDateTime ngayCheckIn;
    private LocalDateTime ngayCheckOut;
    private BigDecimal tongTienPhong;
    private BigDecimal tongTienDichVu;
    private BigDecimal thueVAT;
    private BigDecimal giamGia;
    private BigDecimal tongThanhToan;
    private LocalDateTime ngayTao;
    private HinhThucThanhToan hinhThucThanhToan;
    private List<ChiTietHoaDonAdminResponse> chiTiet;
}
