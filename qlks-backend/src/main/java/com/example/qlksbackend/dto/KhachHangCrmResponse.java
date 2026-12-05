package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class KhachHangCrmResponse {
    private String idKey;
    private Long maKH;
    private String loaiKhach; // THANH_VIEN hoac VANG_LAI
    private String hoTen;
    private String soDienThoai;
    private String email;
    private String cmndCccd;
    private int soLanLuuTru;
    private BigDecimal tongChiTieu;
    private String hangThanhVien; // KIM_CUONG, VANG, THAN_THIET, MOI
    private LocalDateTime lanLuuTruGanNhat;
}
