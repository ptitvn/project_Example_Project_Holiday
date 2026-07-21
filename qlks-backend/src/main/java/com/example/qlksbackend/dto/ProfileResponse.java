package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Du lieu Ho so ca nhan - dung chung cho ca 3 vai tro (KHACHHANG / LETAN / ADMIN).
 * cmndCccd chi co gia tri voi KhachHang, chucVu chi co gia tri voi NhanVien (LeTan/Admin).
 */
@Getter
@AllArgsConstructor
public class ProfileResponse {
    private String hoTen;
    private String email;
    private String soDienThoai;
    private Role vaiTro;
    private String cmndCccd;
    private String chucVu;
}
