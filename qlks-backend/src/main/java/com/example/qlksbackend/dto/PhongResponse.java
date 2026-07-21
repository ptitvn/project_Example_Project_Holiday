package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.TrangThaiPhong;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Du lieu tra ve cho 1 Phong, dung cho danh sach/tim kiem/quan ly Phong (QL13).
 */
@Getter
@AllArgsConstructor
public class PhongResponse {
    private Long maPhong;
    private String soPhong;
    private Integer tang;
    private TrangThaiPhong trangThai;
    private LoaiPhongResponse loaiPhong;
}