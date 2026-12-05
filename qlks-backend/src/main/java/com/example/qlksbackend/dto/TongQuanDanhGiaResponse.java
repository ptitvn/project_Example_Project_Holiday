package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;
import java.util.Map;

@Getter
@AllArgsConstructor
public class TongQuanDanhGiaResponse {
    private double diemTrungBinh;
    private long tongSoDanhGia;
    private Map<Integer, Long> phanBoSao;
    private List<DanhGiaChiTietResponse> danhSach;
}
