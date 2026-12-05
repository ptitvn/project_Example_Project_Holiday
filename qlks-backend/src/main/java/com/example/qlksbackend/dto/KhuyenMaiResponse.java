package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.LoaiGiamGia;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class KhuyenMaiResponse {
    private Long maKM;
    private String maCode;
    private String tenChuongTrinh;
    private LoaiGiamGia loaiGiam;
    private BigDecimal giaTri;
    private BigDecimal giamToiDa;
    private BigDecimal donToiThieu;
    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private Boolean kichHoat;
    private Boolean conHieuLuc;
    private String moTa;
}
