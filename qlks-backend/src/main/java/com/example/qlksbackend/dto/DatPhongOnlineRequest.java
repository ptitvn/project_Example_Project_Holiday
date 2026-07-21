package com.example.qlksbackend.dto;

import com.example.qlksbackend.entity.HinhThucThue;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Khach hang dat phong online (Task Breakdown - Ngay 6, dong 23).
 */
@Getter
@Setter
public class DatPhongOnlineRequest {

    @NotNull(message = "Vui long chon phong")
    private Long maPhong;

    @NotNull(message = "Vui long chon hinh thuc thue")
    private HinhThucThue hinhThucThue;

    @NotNull(message = "Vui long chon ngay gio nhan phong")
    @Future(message = "Ngay gio nhan phong phai o tuong lai")
    private LocalDateTime ngayGioNhanDuKien;

    @NotNull(message = "Vui long chon ngay gio tra phong")
    private LocalDateTime ngayGioTraDuKien;

    private String ghiChu;
}
