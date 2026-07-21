package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

/**
 * Dong chi tiet hoa don cho man hinh Admin - Bao cao doanh thu.
 * Khop voi type ChiTietHoaDon o frontend (maCTHD, tenNoiDung, soLuong, donGia, thanhTien).
 */
@Getter
@AllArgsConstructor
public class ChiTietHoaDonAdminResponse {
    private Long maCTHD;
    private String tenNoiDung;
    private Integer soLuong;
    private BigDecimal donGia;
    private BigDecimal thanhTien;
}
