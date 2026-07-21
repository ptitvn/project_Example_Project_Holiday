package com.example.qlksbackend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ThemDichVuRequest {

    @NotNull(message = "Vui long chon dich vu")
    private Long maDichVu;

    @Min(value = 1, message = "So luong phai tu 1 tro len")
    private Integer soLuong;
}
