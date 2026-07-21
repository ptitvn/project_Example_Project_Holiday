package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

/**
 * Thong ke doanh thu rut gon cho cac the metric o dau trang Bao cao doanh thu
 * (GET /api/admin/revenue-stats). Khop voi type RevenueStats o frontend.
 */
@Getter
@AllArgsConstructor
public class RevenueStatsResponse {
    private BigDecimal tongDoanhThu;
    private BigDecimal doanhThuPhong;
    private BigDecimal doanhThuDichVu;
    private long soHoaDon;
}
