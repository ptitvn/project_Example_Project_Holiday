package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Du lieu de Admin tao truc tiep tai khoan Nhan vien (LETAN hoac ADMIN).
 * KHONG dung cho KHACHHANG - khach hang tu dang ky qua /api/auth/register.
 * (Task Breakdown - Ngay 2, dong 4).
 */
@Getter
@Setter
public class CreateNhanVienRequest {

    @NotBlank(message = "Email khong duoc de trong")
    @Email(message = "Email khong dung dinh dang")
    private String email;

    @NotBlank(message = "Mat khau khong duoc de trong")
    @Size(min = 6, message = "Mat khau toi thieu 6 ky tu")
    private String matKhau;

    @NotNull(message = "Vui long chon vai tro (LETAN hoac ADMIN)")
    private Role vaiTro;

    @NotBlank(message = "Ho ten khong duoc de trong")
    private String hoTen;

    // So dien thoai la TUY CHON: regex cho phep chuoi rong "" HOAC dung dinh dang 0xxxxxxxxx.
    // Neu chi dung "^0\\d{9,10}$" thi chuoi rong se KHONG khop -> Bean Validation bao loi
    // ngay ca khi nguoi dung khong nhap gi, gay ra loi "khong the them nhan vien" sai lech.
    @Pattern(regexp = "^$|^0\\d{9,10}$", message = "So dien thoai khong hop le")
    private String soDienThoai;

    /** Vi du: "Le tan", "Quan ly ca", "Quan tri he thong"... chi de hien thi. */
    private String chucVu;
}