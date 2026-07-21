package com.example.qlksbackend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Le tan xac nhan Quyet toan/Check-out: chon hinh thuc thanh toan va (tuy chon) chiet khau.
 */
@Getter
@Setter
public class ConfirmCheckOutRequest {

    @NotBlank(message = "Vui long chon hinh thuc thanh toan")
    private String hinhThucThanhToan; // TIEN_MAT | CHUYEN_KHOAN | THE

    @DecimalMin(value = "0.0", message = "Giam gia khong duoc am")
    private BigDecimal giamGia;
}
