package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.HinhThucThanhToan;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Hoa don day du sau khi Quyet toan/Check-out - dung de hien thi "Folio" (hoa don in) o Frontend.
 */
@Getter
@AllArgsConstructor
public class HoaDonChiTietResponse {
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
    private List<ChiTietHoaDonItem> chiTiet;
}
