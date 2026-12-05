package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class DanhGiaChiTietResponse {
    private Long maDG;
    private Long maDatPhong;
    private String soPhong;
    private String tenLoaiPhong;
    private String tenKhach;
    private Integer soSao;
    private String nhanXet;
    private LocalDateTime ngayDanhGia;
    private String phanHoi;
    private LocalDateTime ngayPhanHoi;
}
