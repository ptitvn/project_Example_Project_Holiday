package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class DichVuRequest {

    @NotBlank(message = "Ten dich vu khong duoc de trong")
    private String tenDichVu;

    @NotNull(message = "Vui long nhap don gia")
    @Positive(message = "Don gia phai lon hon 0")
    private BigDecimal donGia;

    private String moTa;
}
