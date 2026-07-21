package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class ChiTietHoaDonItem {
    private Long maCTHD;
    private String tenNoiDung;
    private Integer soLuong;
    private BigDecimal donGia;
    private BigDecimal thanhTien;
}
