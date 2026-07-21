package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

/**
 * Xem truoc so tien phai thanh toan TRUOC khi Le tan xac nhan Quyet toan/Check-out.
 * Tinh "tam tinh" tai thoi diem xem (chua chot ngay gio Check-out that su),
 * nen co the xem bat cu luc nao trong khi khach dang luu tru - khong bi chan boi gio du kien.
 */
@Getter
@AllArgsConstructor
public class CheckOutSummaryResponse {
    private BigDecimal tienPhong;
    private BigDecimal tienDichVu;
    private BigDecimal thue;
    private BigDecimal tongTien;
}
