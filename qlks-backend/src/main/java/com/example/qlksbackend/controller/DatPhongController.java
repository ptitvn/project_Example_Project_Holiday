package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.ApiResponse;
import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.DatPhongTaiQuayRequest;
import com.example.qlksbackend.service.DatPhongService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Dat phong danh cho Le tan/Admin: kiem tra trung lich, dat tai quay cho khach vang lai,
 * xem toan bo don. SecurityConfig da gioi han /api/le-tan/** cho hasAnyRole("LETAN","ADMIN").
 * (Task Breakdown - Ngay 5 + Ngay 6, dong 21)
 */
@RestController
@RequestMapping("/api/le-tan/dat-phong")
@RequiredArgsConstructor
public class DatPhongController {

    private final DatPhongService datPhongService;

    @GetMapping("/kiem-tra-trong")
    public ApiResponse<Boolean> kiemTraTrong(
            @RequestParam Long maPhong,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime ngayGioNhan,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime ngayGioTra) {
        boolean conTrong = datPhongService.kiemTraConTrong(maPhong, ngayGioNhan, ngayGioTra);
        return ApiResponse.ok(conTrong);
    }

    @GetMapping
    public ApiResponse<List<DatPhongResponse>> danhSachTatCa() {
        return ApiResponse.ok(datPhongService.danhSachTatCa());
    }

    @PostMapping
    public ApiResponse<DatPhongResponse> datTaiQuay(@Valid @RequestBody DatPhongTaiQuayRequest req) {
        DatPhongResponse res = datPhongService.datPhongTaiQuay(req);
        return ApiResponse.ok("Dat phong tai quay thanh cong!", "MSG01", res);
    }

    /** Le tan/Admin xac nhan 1 don dat online dang "Cho xac nhan" -> "Da xac nhan". */
    @PutMapping("/{maDatPhong}/xac-nhan")
    public ApiResponse<DatPhongResponse> xacNhan(@PathVariable Long maDatPhong) {
        DatPhongResponse res = datPhongService.xacNhanDon(maDatPhong);
        return ApiResponse.ok("Da xac nhan don dat phong.", "MSG01", res);
    }

    /** Le tan/Admin tu choi/huy 1 don (dat online hoac tai quay) khi don chua nhan phong. */
    @PutMapping("/{maDatPhong}/huy")
    public ApiResponse<Void> huy(@PathVariable Long maDatPhong) {
        datPhongService.huyDonBoiLeTan(maDatPhong);
        return ApiResponse.ok("Da huy don dat phong.", "MSG01", null);
    }
}
