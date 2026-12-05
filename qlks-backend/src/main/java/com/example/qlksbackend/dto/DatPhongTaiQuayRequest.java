package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.HinhThucThue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Le tan dat phong tai quay cho khach vang lai (khong can tai khoan).
 * (Task Breakdown - Ngay 6, dong 21)
 */
@Getter
@Setter
public class DatPhongTaiQuayRequest {

    @NotNull(message = "Vui long chon phong")
    private Long maPhong;

    @NotNull(message = "Vui long chon hinh thuc thue")
    private HinhThucThue hinhThucThue;

    @NotNull(message = "Vui long chon ngay gio nhan phong")
    private LocalDateTime ngayGioNhanDuKien;

    @NotNull(message = "Vui long chon ngay gio tra phong")
    private LocalDateTime ngayGioTraDuKien;

    @NotBlank(message = "Vui long nhap ho ten khach")
    private String hoTenKhach;

    @NotBlank(message = "Vui long nhap so dien thoai khach")
    private String soDienThoaiKhach;

    private String ghiChu;

    /** Neu true, he thong thuc hien Check-in luon cho khach vang lai nhan phong ngay tai quay. */
    private Boolean checkInNgay;
}
