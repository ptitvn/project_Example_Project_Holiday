package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@AllArgsConstructor
public class DoanhThuResponse {
    private LocalDate tuNgay;
    private LocalDate denNgay;
    private long tongSoHoaDon;
    private BigDecimal tongDoanhThu;
    private BigDecimal tongTienPhong;
    private BigDecimal tongTienDichVu;
    private List<HoaDonResponse> danhSachHoaDon;
}
