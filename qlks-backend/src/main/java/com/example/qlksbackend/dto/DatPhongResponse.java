package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.HinhThucThue;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class DatPhongResponse {
    private Long maDatPhong;
    private PhongResponse phong;
    private String tenKhach;         // KhachHang.hoTen hoac hoTenKhach (vang lai)
    private String soDienThoaiKhach; // KhachHang.soDienThoai hoac soDienThoaiKhach (vang lai)
    private HinhThucThue hinhThucThue;
    private LocalDateTime ngayGioNhanDuKien;
    private LocalDateTime ngayGioTraDuKien;
    private TrangThaiDatPhong trangThai;
    private String ghiChu;
    private LocalDateTime ngayTao;

    /** Tam tinh de KH tham khao truoc khi xac nhan; hoa don chinh thuc se lam o Ngay 7-8. */
    private BigDecimal tamTinh;
}
