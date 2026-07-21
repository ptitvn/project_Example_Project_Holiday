package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import lombok.AllArgsConstructor;
import lombok.Getter;

/** Du lieu tra ve khi Admin xem danh sach/chi tiet Nhan vien. */
@Getter
@AllArgsConstructor
public class NhanVienResponse {
    private Long maNV;
    private String email;
    private String hoTen;
    private String soDienThoai;
    private String chucVu;
    private Role vaiTro;
    private TrangThaiTaiKhoan trangThai;
}
