package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.GhiChuCaTrucRequest;
import com.example.qlksbackend.dto.GhiChuCaTrucResponse;
import com.example.qlksbackend.entity.GhiChuCaTruc;
import com.example.qlksbackend.entity.NhanVien;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.GhiChuCaTrucRepository;
import com.example.qlksbackend.repository.NhanVienRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Ghi chu ban giao ca truc (Le tan/Admin) - hien thi o Bang dieu khien Le tan.
 */
@Service
@RequiredArgsConstructor
public class GhiChuCaTrucService {

    private final GhiChuCaTrucRepository ghiChuCaTrucRepository;
    private final NhanVienRepository nhanVienRepository;

    @Transactional(readOnly = true)
    public List<GhiChuCaTrucResponse> layGhiChuGanDay() {
        return ghiChuCaTrucRepository.findTop10ByOrderByNgayTaoDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public GhiChuCaTrucResponse themGhiChu(String tenDangNhap, GhiChuCaTrucRequest req) {
        NhanVien nhanVien = nhanVienRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so nhan vien.", "MSG02"));

        GhiChuCaTruc ghiChu = GhiChuCaTruc.builder()
                .noiDung(req.getNoiDung())
                .nguoiTao(nhanVien)
                .build();
        ghiChuCaTrucRepository.save(ghiChu);

        return toResponse(ghiChu);
    }

    private GhiChuCaTrucResponse toResponse(GhiChuCaTruc g) {
        return new GhiChuCaTrucResponse(
                g.getMaGhiChu(), g.getNoiDung(), g.getNguoiTao().getHoTen(), g.getNgayTao());
    }
}
