package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
public class TongQuanVanHanhResponse {
    private int tongSoPhong;
    private int phongTrong;
    private int phongDaDat;
    private int phongDangO;
    private int phongDangDon;
    private int congSuatPhanTram;

    private int donChoXacNhan;
    private int khachSapDen24h;
    private int khachDangLuuTru;
    private int khachSapTraHomNay;

    private BigDecimal doanhThuHomNay;
    private BigDecimal doanhThuThangNay;
    private double diemDanhGiaTrungBinh;
    private long tongSoDanhGia;

    private List<HoatDongGanDayItem> hoatDongGanDay;

    @Getter
    @AllArgsConstructor
    public static class HoatDongGanDayItem {
        private String loai; // DAT_PHONG, CHECK_IN, CHECK_OUT, DANH_GIA
        private String tieuDe;
        private String moTa;
        private LocalDateTime thoiGian;
    }
}
