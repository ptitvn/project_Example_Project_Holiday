package com.example.qlksbackend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Du lieu dang ky tai khoan Khach hang (QL01 - QLKS_SRS.docx).
 * Chi danh cho Khach hang tu dang ky tren Front-end; NhanVien/Admin do Admin tao truc tiep (khong dung form nay).
 */
@Getter
@Setter
public class RegisterRequest {

    @NotBlank(message = "Ho ten khong duoc de trong")
    private String hoTen;

    @NotBlank(message = "Email khong duoc de trong")
    @Email(message = "Email khong dung dinh dang")
    private String email;

    @NotBlank(message = "So dien thoai khong duoc de trong")
    @Pattern(regexp = "^0\\d{9,10}$", message = "So dien thoai khong hop le")
    private String soDienThoai;

    @NotBlank(message = "Mat khau khong duoc de trong")
    @Size(min = 6, message = "Mat khau toi thieu 6 ky tu")
    private String matKhau;

    @NotBlank(message = "Vui long xac nhan mat khau")
    private String xacNhanMatKhau;

    private String cmndCccd;
}
