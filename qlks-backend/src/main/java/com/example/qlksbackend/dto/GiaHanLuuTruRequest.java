package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class GiaHanLuuTruRequest {

    @NotNull(message = "Vui long chon ngay gio tra phong moi")
    private LocalDateTime ngayGioTraMoi;

    private String ghiChuThem;
}
