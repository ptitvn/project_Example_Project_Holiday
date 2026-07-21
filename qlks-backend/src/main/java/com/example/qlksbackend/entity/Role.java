package com.example.qlksbackend.entity;

/**
 * Vai trò tài khoản trong hệ thống - tương ứng cột VaiTro (bảng TaiKhoan trong ERD - Hinh 2.1).
 * Dùng để phân quyền chức năng theo bảng 2.5.1 - QLKS_SRS.docx.
 */
public enum Role {
    KHACHHANG,
    LETAN,
    ADMIN
}
