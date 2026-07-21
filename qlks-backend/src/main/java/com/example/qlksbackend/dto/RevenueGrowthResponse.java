package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Du lieu cho khoi "Tang truong Doanh thu" o Dashboard Admin (7 ngay gan nhat).
 */
@Getter
@AllArgsConstructor
public class RevenueGrowthResponse {
    private List<DiemDoanhThuNgay> danhSachNgay;
    private BigDecimal phanTramTangTruong;

    @Getter
    @AllArgsConstructor
    public static class DiemDoanhThuNgay {
        private LocalDate ngay;
        private BigDecimal doanhThu;
    }
}
