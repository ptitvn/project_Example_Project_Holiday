package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GhiChuCaTrucRequest {

    @NotBlank(message = "Vui long nhap noi dung ghi chu")
    @Size(max = 1000, message = "Noi dung ghi chu toi da 1000 ky tu")
    private String noiDung;
}
