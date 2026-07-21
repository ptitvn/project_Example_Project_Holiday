package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PhongRequest {

    @NotBlank(message = "So phong khong duoc de trong")
    private String soPhong;

    private Integer tang;

    @NotNull(message = "Vui long chon loai phong")
    private Long maLoaiPhong;
}
