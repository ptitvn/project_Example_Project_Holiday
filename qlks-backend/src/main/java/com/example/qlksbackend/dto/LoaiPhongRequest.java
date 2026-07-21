package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/** (Task Breakdown - Ngay 3, dong 11): cau hinh gia theo gio, gia theo ngay. */
@Getter
@Setter
public class LoaiPhongRequest {

    @NotBlank(message = "Ten loai phong khong duoc de trong")
    private String tenLoaiPhong;

    @NotNull(message = "Vui long nhap gia theo gio")
    @Positive(message = "Gia theo gio phai lon hon 0")
    private BigDecimal giaTheoGio;

    @NotNull(message = "Vui long nhap gia theo ngay")
    @Positive(message = "Gia theo ngay phai lon hon 0")
    private BigDecimal giaTheoNgay;

    @PositiveOrZero(message = "Suc chua khong hop le")
    private Integer sucChua;

    private String moTa;
}
