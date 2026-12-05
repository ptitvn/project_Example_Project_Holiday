package com.example.qlksbackend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoiPhongRequest {

    @NotNull(message = "Vui long chon phong moi")
    private Long maPhongMoi;

    private String lyDo;
}
