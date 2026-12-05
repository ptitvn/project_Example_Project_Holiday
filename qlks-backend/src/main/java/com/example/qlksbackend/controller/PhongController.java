package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.DichVuResponse;
import com.example.qlksbackend.dto.KhuyenMaiResponse;
import com.example.qlksbackend.dto.LoaiPhongResponse;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.dto.TongQuanDanhGiaResponse;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.service.DanhGiaService;
import com.example.qlksbackend.service.DichVuService;
import com.example.qlksbackend.service.KhuyenMaiService;
import com.example.qlksbackend.service.LoaiPhongService;
import com.example.qlksbackend.service.PhongService;
import com.example.qlksbackend.service.VanHanhNangCaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * API cong khai cho Khach hang xem/tim phong, hang phong, dich vu, khuyen mai va danh gia.
 */
@RestController
@RequestMapping("/api/phong")
@RequiredArgsConstructor
public class PhongController {

    private final PhongService phongService;
    private final LoaiPhongService loaiPhongService;
    private final DichVuService dichVuService;
    private final DanhGiaService danhGiaService;
    private final KhuyenMaiService khuyenMaiService;
    private final VanHanhNangCaoService vanHanhNangCaoService;

    /** Khach hang xem danh sach phong con trong (mac dinh chi hien TRONG). */
    @GetMapping("/xem")
    public ApiResponse<List<PhongResponse>> xemPhongTrong() {
        return ApiResponse.ok(phongService.timKiem(null, TrangThaiPhong.TRONG));
    }

    /** Tim kiem nang cao theo so phong, trang thai, hang phong, suc chua, gia toi da va khoang ngay gio. */
    @GetMapping("/tim-kiem")
    public ApiResponse<List<PhongResponse>> timKiem(
            @RequestParam(required = false) String soPhong,
            @RequestParam(required = false) TrangThaiPhong trangThai,
            @RequestParam(required = false) Long maLoaiPhong,
            @RequestParam(required = false) Integer soNguoi,
            @RequestParam(required = false) BigDecimal giaToiDa,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime ngayGioNhan,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime ngayGioTra) {

        if (maLoaiPhong == null && soNguoi == null && giaToiDa == null && ngayGioNhan == null && ngayGioTra == null) {
            return ApiResponse.ok(phongService.timKiem(soPhong, trangThai));
        }
        return ApiResponse.ok(vanHanhNangCaoService.timKiemPhongNangCao(
                soPhong, trangThai, maLoaiPhong, soNguoi, giaToiDa, ngayGioNhan, ngayGioTra));
    }

    @GetMapping("/loai-phong")
    public ApiResponse<List<LoaiPhongResponse>> danhSachLoaiPhong() {
        return ApiResponse.ok(loaiPhongService.danhSach());
    }

    @GetMapping("/dich-vu")
    public ApiResponse<List<DichVuResponse>> danhSachDichVu() {
        return ApiResponse.ok(dichVuService.danhSach());
    }

    @GetMapping("/danh-gia")
    public ApiResponse<TongQuanDanhGiaResponse> danhSachDanhGia() {
        return ApiResponse.ok(danhGiaService.layTongQuanDanhGia());
    }

    @GetMapping("/khuyen-mai")
    public ApiResponse<List<KhuyenMaiResponse>> danhSachKhuyenMaiHieuLuc() {
        return ApiResponse.ok(khuyenMaiService.danhSachDangHieuLuc());
    }
}
