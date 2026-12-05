package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PhanHoiDanhGiaRequest {
    @NotBlank(message = "Vui long nhap noi dung phan hoi")
    private String phanHoi;
}
