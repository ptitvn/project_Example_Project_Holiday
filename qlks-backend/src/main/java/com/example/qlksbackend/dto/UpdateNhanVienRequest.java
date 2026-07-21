package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

/** Du lieu Admin dung de sua thong tin ho so 1 Nhan vien da ton tai (khong doi email/vai tro o day). */
@Getter
@Setter
public class UpdateNhanVienRequest {

    @NotBlank(message = "Ho ten khong duoc de trong")
    private String hoTen;

    // Cung ly do nhu CreateNhanVienRequest: cho phep chuoi rong vi truong nay tuy chon.
    @Pattern(regexp = "^$|^0\\d{9,10}$", message = "So dien thoai khong hop le")
    private String soDienThoai;

    private String chucVu;
}