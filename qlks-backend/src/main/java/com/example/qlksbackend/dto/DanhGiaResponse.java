package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class DanhGiaResponse {
    private Long maDG;
    private Long maDatPhong;
    private Integer soSao;
    private String nhanXet;
    private LocalDateTime ngayDanhGia;
}
