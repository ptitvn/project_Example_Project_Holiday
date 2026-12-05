package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.DatPhongOnlineRequest;
import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.HoaDonChiTietResponse;
import com.example.qlksbackend.service.DatPhongService;
import com.example.qlksbackend.service.HoaDonService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Dat phong online + Quan ly don cua Khach hang.
 * SecurityConfig da gioi han /api/khach-hang/** cho hasRole("KHACHHANG").
 * (Task Breakdown - Ngay 6, dong 23 va 24)
 */
@RestController
@RequestMapping("/api/khach-hang/dat-phong")
@RequiredArgsConstructor
public class KhachHangDatPhongController {

    private final DatPhongService datPhongService;
    private final HoaDonService hoaDonService;

    @PostMapping
    public ApiResponse<DatPhongResponse> datPhong(Authentication authentication,
                                                  @Valid @RequestBody DatPhongOnlineRequest req) {
        DatPhongResponse res = datPhongService.datPhongOnline(authentication.getName(), req);
        return ApiResponse.ok("Dat phong thanh cong! Vui long cho xac nhan tu khach san.", "MSG01", res);
    }

    @GetMapping
    public ApiResponse<List<DatPhongResponse>> donCuaToi(Authentication authentication) {
        return ApiResponse.ok(datPhongService.danhSachCuaKhachHang(authentication.getName()));
    }

    @PutMapping("/{maDatPhong}/huy")
    public ApiResponse<Void> huyDon(Authentication authentication, @PathVariable Long maDatPhong) {
        datPhongService.huyDonCuaKhachHang(authentication.getName(), maDatPhong);
        return ApiResponse.ok("Da huy don dat phong.", "MSG01", null);
    }

    @GetMapping("/{maDatPhong}/hoa-don")
    public ApiResponse<HoaDonChiTietResponse> xemHoaDonCuaToi(Authentication authentication,
                                                              @PathVariable Long maDatPhong) {
        return ApiResponse.ok(hoaDonService.layHoaDonChiTietCuaKhachHang(authentication.getName(), maDatPhong));
    }
}
