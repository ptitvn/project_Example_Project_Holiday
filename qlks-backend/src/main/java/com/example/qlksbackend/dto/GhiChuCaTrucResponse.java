package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class GhiChuCaTrucResponse {
    private Long maGhiChu;
    private String noiDung;
    private String tenNguoiTao;
    private LocalDateTime ngayTao;
}
