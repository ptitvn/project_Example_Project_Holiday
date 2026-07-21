package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.GhiChuCaTrucRequest;
import com.example.qlksbackend.dto.GhiChuCaTrucResponse;
import com.example.qlksbackend.service.GhiChuCaTrucService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Ghi chu ban giao ca truc - danh cho Le tan/Admin (SecurityConfig: /api/le-tan/** hasAnyRole LETAN, ADMIN).
 */
@RestController
@RequestMapping("/api/le-tan/ghi-chu")
@RequiredArgsConstructor
public class LeTanGhiChuController {

    private final GhiChuCaTrucService ghiChuCaTrucService;

    @GetMapping
    public ApiResponse<List<GhiChuCaTrucResponse>> danhSachGhiChu() {
        return ApiResponse.ok(ghiChuCaTrucService.layGhiChuGanDay());
    }

    @PostMapping
    public ApiResponse<GhiChuCaTrucResponse> themGhiChu(
            @Valid @RequestBody GhiChuCaTrucRequest req,
            Authentication authentication) {
        GhiChuCaTrucResponse res = ghiChuCaTrucService.themGhiChu(authentication.getName(), req);
        return ApiResponse.ok("Da them ghi chu ban giao ca!", "MSG01", res);
    }
}
