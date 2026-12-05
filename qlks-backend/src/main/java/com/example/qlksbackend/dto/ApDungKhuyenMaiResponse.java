package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class ApDungKhuyenMaiResponse {
    private String maCode;
    private String tenChuongTrinh;
    private BigDecimal soTienGiam;
    private BigDecimal tongSauGiam;
}
