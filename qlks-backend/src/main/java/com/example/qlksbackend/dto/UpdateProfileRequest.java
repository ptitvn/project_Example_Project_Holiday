package com.example.qlksbackend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

/**
 * Du lieu cap nhat Ho so ca nhan (Ho ten / SDT). Email duoc gui kem de doi chieu
 * nhung KHONG duoc phep thay doi qua API nay vi email dang la ten dang nhap (tenDangNhap)
 * dung de xac thuc JWT - xem AuthService.capNhatThongTinCaNhan().
 */
@Getter
@Setter
public class UpdateProfileRequest {

    @NotBlank(message = "Ho ten khong duoc de trong")
    private String hoTen;

    @NotBlank(message = "Email khong duoc de trong")
    @Email(message = "Email khong dung dinh dang")
    private String email;

    @NotBlank(message = "So dien thoai khong duoc de trong")
    @Pattern(regexp = "^0\\d{9,10}$", message = "So dien thoai khong hop le")
    private String soDienThoai;
}
