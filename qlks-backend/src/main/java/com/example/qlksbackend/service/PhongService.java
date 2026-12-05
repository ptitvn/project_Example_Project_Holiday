package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.LoaiPhongResponse;
import com.example.qlksbackend.dto.PhongRequest;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.dto.SoDoPhongResponse;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.LoaiPhongRepository;
import com.example.qlksbackend.repository.PhongRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * QL13 - Quan ly Phong (Task Breakdown - Ngay 3, dong 12) va tim kiem/loc (Ngay 4, dong 13).
 */
@Service
@RequiredArgsConstructor
public class PhongService {

    private final PhongRepository phongRepository;
    private final LoaiPhongRepository loaiPhongRepository;

    @Transactional(readOnly = true)
    public List<PhongResponse> danhSach() {
        return phongRepository.findAll().stream().map(this::toResponse).toList();
    }

    /**
     * So do phong truc quan - nhom toan bo phong theo tang.
     * Key la so tang (tang 1, 2, 3...), value la danh sach phong cua tang do
     * duoc sap xep theo so phong tang dan.
     */
    @Transactional(readOnly = true)
    public SoDoPhongResponse soDoPhongTheoTang() {
        List<Phong> dsPhong = phongRepository.findAll();
        Map<Integer, List<PhongResponse>> phongTheoTang = dsPhong.stream()
                .sorted(Comparator.comparing(Phong::getSoPhong))
                .map(this::toResponse)
                .collect(Collectors.groupingBy(PhongResponse::getTang));
        return new SoDoPhongResponse(phongTheoTang, dsPhong.size());
    }

    /**
     * Tim kiem/loc phong theo So phong (tuong doi) HOAC theo Trang thai.
     * Dung chung cho ca API cong khai (/api/phong/tim-kiem) va bo loc trong trang Admin.
     * Neu khong truyen tham so nao thi tra ve toan bo danh sach.
     */
    @Transactional(readOnly = true)
    public List<PhongResponse> timKiem(String soPhong, TrangThaiPhong trangThai) {
        List<Phong> ketQua;
        if (StringUtils.hasText(soPhong)) {
            ketQua = phongRepository.findBySoPhongContainingIgnoreCase(soPhong.trim());
        } else if (trangThai != null) {
            ketQua = phongRepository.findByTrangThai(trangThai);
        } else {
            ketQua = phongRepository.findAll();
        }
        if (trangThai != null && StringUtils.hasText(soPhong)) {
            ketQua = ketQua.stream().filter(p -> p.getTrangThai() == trangThai).toList();
        }
        return ketQua.stream().map(this::toResponse).toList();
    }

    @Transactional
    public PhongResponse tao(PhongRequest req) {
        if (phongRepository.existsBySoPhong(req.getSoPhong())) {
            throw new ApiException("So phong nay da ton tai.", "MSG02");
        }
        LoaiPhong loaiPhong = timLoaiPhong(req.getMaLoaiPhong());
        Phong p = Phong.builder()
                .soPhong(req.getSoPhong())
                .tang(req.getTang())
                .loaiPhong(loaiPhong)
                .trangThai(TrangThaiPhong.TRONG)
                .build();
        phongRepository.save(p);
        return toResponse(p);
    }

    @Transactional
    public PhongResponse sua(Long maPhong, PhongRequest req) {
        Phong p = timPhong(maPhong);
        if (!p.getSoPhong().equalsIgnoreCase(req.getSoPhong()) && phongRepository.existsBySoPhong(req.getSoPhong())) {
            throw new ApiException("So phong nay da ton tai.", "MSG02");
        }
        LoaiPhong loaiPhong = timLoaiPhong(req.getMaLoaiPhong());
        p.setSoPhong(req.getSoPhong());
        p.setTang(req.getTang());
        p.setLoaiPhong(loaiPhong);
        return toResponse(p);
    }

    /** Doi trang thai phong - dung noi bo cho luong Check-in/Check-out/don phong sau nay. */
    @Transactional
    public PhongResponse doiTrangThai(Long maPhong, TrangThaiPhong trangThaiMoi) {
        Phong p = timPhong(maPhong);
        p.setTrangThai(trangThaiMoi);
        return toResponse(p);
    }

    /**
     * Le tan/Admin danh dau 1 phong "Dang don" da don xong -> chuyen ve "Trong", san sang
     * don khach moi. Chi ap dung khi phong dang thuc su o trang thai Dang don, tranh bam nham
     * lam mat trang thai "Co khach" cua phong khac.
     */
    @Transactional
    public PhongResponse danhDauDonXong(Long maPhong) {
        Phong p = timPhong(maPhong);
        if (p.getTrangThai() != TrangThaiPhong.DANG_DON) {
            throw new ApiException("Chi ap dung cho phong dang o trang thai \"Dang don\".", "MSG02");
        }
        p.setTrangThai(TrangThaiPhong.TRONG);
        return toResponse(p);
    }

    /** Le tan/Admin chuyen phong TRONG <-> DANG_DON (yeu cau buong phong don dep / bao tri nhe). */
    @Transactional
    public PhongResponse chuyenTrangThaiBuongPhong(Long maPhong, TrangThaiPhong trangThaiMoi) {
        Phong p = timPhong(maPhong);
        if (p.getTrangThai() == TrangThaiPhong.DANG_O) {
            throw new ApiException("Phong dang co khach luu tru, vui long Check-out hoac Doi phong truoc.", "MSG02");
        }
        if (trangThaiMoi != TrangThaiPhong.TRONG && trangThaiMoi != TrangThaiPhong.DANG_DON) {
            throw new ApiException("Chi cho phep chuyen giua trang thai TRONG va DANG_DON.", "MSG02");
        }
        p.setTrangThai(trangThaiMoi);
        return toResponse(p);
    }

    @Transactional
    public void xoa(Long maPhong) {
        Phong p = timPhong(maPhong);
        if (p.getTrangThai() == TrangThaiPhong.DANG_O) {
            throw new ApiException("Khong the xoa phong dang co khach.", "MSG02");
        }
        phongRepository.delete(p);
    }

    private Phong timPhong(Long id) {
        return phongRepository.findById(id)
                .orElseThrow(() -> new ApiException("Khong tim thay phong.", "MSG02"));
    }

    private LoaiPhong timLoaiPhong(Long id) {
        return loaiPhongRepository.findById(id)
                .orElseThrow(() -> new ApiException("Khong tim thay loai phong.", "MSG02"));
    }

    private PhongResponse toResponse(Phong p) {
        LoaiPhong lp = p.getLoaiPhong();
        LoaiPhongResponse lpRes = new LoaiPhongResponse(
                lp.getMaLoaiPhong(), lp.getTenLoaiPhong(), lp.getGiaTheoGio(),
                lp.getGiaTheoNgay(), lp.getSucChua(), lp.getMoTa());
        return new PhongResponse(p.getMaPhong(), p.getSoPhong(), p.getTang(), p.getTrangThai(), lpRes);
    }
}