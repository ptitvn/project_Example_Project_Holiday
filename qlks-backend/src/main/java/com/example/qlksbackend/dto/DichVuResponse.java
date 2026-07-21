package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class DichVuResponse {
    private Long maDV;
    private String tenDichVu;
    private BigDecimal donGia;
    private String moTa;
}
