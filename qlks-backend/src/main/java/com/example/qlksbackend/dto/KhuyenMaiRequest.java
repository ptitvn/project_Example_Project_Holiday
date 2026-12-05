package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.LoaiGiamGia;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class KhuyenMaiRequest {

    @NotBlank(message = "Vui long nhap ma code khuyen mai")
    private String maCode;

    @NotBlank(message = "Vui long nhap ten chuong trinh")
    private String tenChuongTrinh;

    @NotNull(message = "Vui long chon loai giam gia")
    private LoaiGiamGia loaiGiam;

    @NotNull(message = "Vui long nhap gia tri giam")
    @Min(value = 1, message = "Gia tri giam phai lon hon 0")
    private BigDecimal giaTri;

    private BigDecimal giamToiDa;

    private BigDecimal donToiThieu;

    @NotNull(message = "Vui long chon ngay bat dau")
    private LocalDate ngayBatDau;

    @NotNull(message = "Vui long chon ngay ket thuc")
    private LocalDate ngayKetThuc;

    private Boolean kichHoat = true;

    private String moTa;
}
