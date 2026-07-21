package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChangePasswordRequest {

    @NotBlank(message = "Vui long nhap mat khau hien tai")
    private String matKhauCu;

    @NotBlank(message = "Vui long nhap mat khau moi")
    @Size(min = 6, message = "Mat khau moi toi thieu 6 ky tu")
    private String matKhauMoi;
}
