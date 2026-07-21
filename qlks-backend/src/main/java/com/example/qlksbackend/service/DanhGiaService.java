package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DanhGiaRequest;
import com.example.qlksbackend.dto.DanhGiaResponse;
import com.example.qlksbackend.entity.DanhGia;
import com.example.qlksbackend.entity.DatPhong;
import com.example.qlksbackend.entity.KhachHang;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DanhGiaRepository;
import com.example.qlksbackend.repository.DatPhongRepository;
import com.example.qlksbackend.repository.KhachHangRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Danh gia / phan hoi cua Khach hang sau khi tra phong (Task Breakdown - Ngay 7).
 */
@Service
@RequiredArgsConstructor
public class DanhGiaService {

    private final DatPhongRepository datPhongRepository;
    private final KhachHangRepository khachHangRepository;
    private final DanhGiaRepository danhGiaRepository;

    /** Danh sach ma dat phong ma khach hang dang dang nhap da danh gia (de FE loc bo khoi danh sach cho danh gia). */
    @Transactional(readOnly = true)
    public List<Long> danhSachMaDatPhongDaDanhGia(String tenDangNhap) {
        return danhGiaRepository.findMaDatPhongDaDanhGia(tenDangNhap);
    }

    @Transactional
    public DanhGiaResponse guiDanhGia(String tenDangNhap, Long maDatPhong, DanhGiaRequest req) {
        KhachHang khachHang = khachHangRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so khach hang.", "MSG02"));

        DatPhong dat = datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));

        if (dat.getKhachHang() == null || !dat.getKhachHang().getMaKH().equals(khachHang.getMaKH())) {
            throw new ApiException("Ban khong co quyen danh gia don nay.", "MSG02");
        }
        if (dat.getTrangThai() != TrangThaiDatPhong.DA_CHECKOUT) {
            throw new ApiException("Chi danh gia duoc sau khi da tra phong.", "MSG02");
        }
        if (danhGiaRepository.existsByDatPhong_MaDatPhong(maDatPhong)) {
            throw new ApiException("Ban da danh gia don nay roi.", "MSG02");
        }

        DanhGia danhGia = DanhGia.builder()
                .datPhong(dat)
                .soSao(req.getSoSao())
                .nhanXet(req.getNhanXet())
                .build();
        danhGiaRepository.save(danhGia);

        return new DanhGiaResponse(
                danhGia.getMaDG(), maDatPhong, danhGia.getSoSao(),
                danhGia.getNhanXet(), danhGia.getNgayDanhGia());
    }
}
