package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
public class HoaDonResponse {
    private Long maHD;
    private Long maDatPhong;
    private String soPhong;
    private String tenKhach;
    private BigDecimal tienPhong;
    private BigDecimal tienDichVu;
    private BigDecimal tongTien;
    private LocalDateTime ngayLap;
    private List<DichVuSuDungResponse> danhSachDichVu;
}
