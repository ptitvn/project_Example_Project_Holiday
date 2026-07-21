package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;
import java.util.Map;

/**
 * Du lieu tra ve cho So do phong truc quan (Room Matrix),
 * da duoc nhom theo tung tang de Frontend ve luoi de dang.
 */
@Getter
@AllArgsConstructor
public class SoDoPhongResponse {

    private Map<Integer, List<PhongResponse>> phongTheoTang;
    private int tongSoPhong;
}
