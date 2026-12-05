package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DanhGiaChiTietResponse;
import com.example.qlksbackend.dto.DanhGiaRequest;
import com.example.qlksbackend.dto.DanhGiaResponse;
import com.example.qlksbackend.dto.TongQuanDanhGiaResponse;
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

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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

    @Transactional(readOnly = true)
    public TongQuanDanhGiaResponse layTongQuanDanhGia() {
        List<DanhGia> ds = danhGiaRepository.findAllByOrderByNgayDanhGiaDesc();
        long tong = ds.size();
        double diemTB = tong > 0
                ? BigDecimal.valueOf(ds.stream().mapToInt(DanhGia::getSoSao).average().orElse(0.0))
                        .setScale(1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        Map<Integer, Long> phanBo = new LinkedHashMap<>();
        for (int s = 5; s >= 1; s--) {
            final int sao = s;
            phanBo.put(sao, ds.stream().filter(d -> d.getSoSao() != null && d.getSoSao() == sao).count());
        }

        List<DanhGiaChiTietResponse> danhSach = ds.stream()
                .map(this::toChiTiet)
                .toList();

        return new TongQuanDanhGiaResponse(diemTB, tong, phanBo, danhSach);
    }

    @Transactional
    public DanhGiaChiTietResponse phanHoiDanhGia(Long maDG, String noiDungPhanHoi) {
        DanhGia dg = danhGiaRepository.findById(maDG)
                .orElseThrow(() -> new ApiException("Khong tim thay danh gia.", "MSG02"));
        dg.setPhanHoi(noiDungPhanHoi.trim());
        dg.setNgayPhanHoi(LocalDateTime.now());
        danhGiaRepository.save(dg);
        return toChiTiet(dg);
    }

    private DanhGiaChiTietResponse toChiTiet(DanhGia dg) {
        DatPhong dat = dg.getDatPhong();
        String tenKhach = dat.getKhachHang() != null ? dat.getKhachHang().getHoTen() : dat.getHoTenKhach();
        return new DanhGiaChiTietResponse(
                dg.getMaDG(),
                dat.getMaDatPhong(),
                dat.getPhong().getSoPhong(),
                dat.getPhong().getLoaiPhong().getTenLoaiPhong(),
                tenKhach != null ? tenKhach : "Khach luu tru",
                dg.getSoSao(),
                dg.getNhanXet(),
                dg.getNgayDanhGia(),
                dg.getPhanHoi(),
                dg.getNgayPhanHoi()
        );
    }
}
