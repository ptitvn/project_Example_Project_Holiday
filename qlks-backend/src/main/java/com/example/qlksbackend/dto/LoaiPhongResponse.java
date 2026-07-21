package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class LoaiPhongResponse {
    private Long maLoaiPhong;
    private String tenLoaiPhong;
    private BigDecimal giaTheoGio;
    private BigDecimal giaTheoNgay;
    private Integer sucChua;
    private String moTa;
}
