package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.ApDungKhuyenMaiResponse;
import com.example.qlksbackend.dto.KhuyenMaiRequest;
import com.example.qlksbackend.dto.KhuyenMaiResponse;
import com.example.qlksbackend.entity.KhuyenMai;
import com.example.qlksbackend.entity.LoaiGiamGia;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.KhuyenMaiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class KhuyenMaiService {

    private final KhuyenMaiRepository khuyenMaiRepository;

    @Transactional(readOnly = true)
    public List<KhuyenMaiResponse> danhSachTatCa() {
        return khuyenMaiRepository.findAllByOrderByMaKMDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<KhuyenMaiResponse> danhSachDangHieuLuc() {
        return khuyenMaiRepository.findAllByOrderByMaKMDesc().stream()
                .map(this::toResponse)
                .filter(KhuyenMaiResponse::getConHieuLuc)
                .toList();
    }

    @Transactional
    public KhuyenMaiResponse tao(KhuyenMaiRequest req) {
        String code = chuanHoaCode(req.getMaCode());
        if (khuyenMaiRepository.existsByMaCodeIgnoreCase(code)) {
            throw new ApiException("Ma khuyen mai '" + code + "' da ton tai.", "MSG02");
        }
        validateRequest(req);

        KhuyenMai km = KhuyenMai.builder()
                .maCode(code)
                .tenChuongTrinh(req.getTenChuongTrinh().trim())
                .loaiGiam(req.getLoaiGiam())
                .giaTri(req.getGiaTri())
                .giamToiDa(req.getGiamToiDa())
                .donToiThieu(req.getDonToiThieu() != null ? req.getDonToiThieu() : BigDecimal.ZERO)
                .ngayBatDau(req.getNgayBatDau())
                .ngayKetThuc(req.getNgayKetThuc())
                .kichHoat(req.getKichHoat() == null || req.getKichHoat())
                .moTa(req.getMoTa())
                .build();
        khuyenMaiRepository.save(km);
        return toResponse(km);
    }

    @Transactional
    public KhuyenMaiResponse sua(Long maKM, KhuyenMaiRequest req) {
        KhuyenMai km = timHoacLoi(maKM);
        String code = chuanHoaCode(req.getMaCode());
        if (!km.getMaCode().equalsIgnoreCase(code) && khuyenMaiRepository.existsByMaCodeIgnoreCase(code)) {
            throw new ApiException("Ma khuyen mai '" + code + "' da ton tai.", "MSG02");
        }
        validateRequest(req);

        km.setMaCode(code);
        km.setTenChuongTrinh(req.getTenChuongTrinh().trim());
        km.setLoaiGiam(req.getLoaiGiam());
        km.setGiaTri(req.getGiaTri());
        km.setGiamToiDa(req.getGiamToiDa());
        km.setDonToiThieu(req.getDonToiThieu() != null ? req.getDonToiThieu() : BigDecimal.ZERO);
        km.setNgayBatDau(req.getNgayBatDau());
        km.setNgayKetThuc(req.getNgayKetThuc());
        if (req.getKichHoat() != null) {
            km.setKichHoat(req.getKichHoat());
        }
        km.setMoTa(req.getMoTa());
        return toResponse(km);
    }

    @Transactional
    public KhuyenMaiResponse doiTrangThai(Long maKM) {
        KhuyenMai km = timHoacLoi(maKM);
        km.setKichHoat(!Boolean.TRUE.equals(km.getKichHoat()));
        return toResponse(km);
    }

    @Transactional
    public void xoa(Long maKM) {
        KhuyenMai km = timHoacLoi(maKM);
        khuyenMaiRepository.delete(km);
    }

    @Transactional(readOnly = true)
    public ApDungKhuyenMaiResponse kiemTraVaTinhGiam(String rawCode, BigDecimal tongTienTamTinh) {
        if (rawCode == null || rawCode.isBlank()) {
            throw new ApiException("Vui long nhap ma khuyen mai.", "MSG02");
        }
        String code = chuanHoaCode(rawCode);
        KhuyenMai km = khuyenMaiRepository.findByMaCodeIgnoreCase(code)
                .orElseThrow(() -> new ApiException("Ma khuyen mai '" + code + "' khong ton tai.", "MSG02"));

        if (!Boolean.TRUE.equals(km.getKichHoat())) {
            throw new ApiException("Ma khuyen mai nay hien dang tam ngung.", "MSG02");
        }
        LocalDate homNay = LocalDate.now();
        if (homNay.isBefore(km.getNgayBatDau())) {
            throw new ApiException("Chuong trinh khuyen mai chua bat dau.", "MSG02");
        }
        if (homNay.isAfter(km.getNgayKetThuc())) {
            throw new ApiException("Ma khuyen mai da het han.", "MSG02");
        }
        BigDecimal tong = tongTienTamTinh != null ? tongTienTamTinh : BigDecimal.ZERO;
        if (km.getDonToiThieu() != null && tong.compareTo(km.getDonToiThieu()) < 0) {
            throw new ApiException("Hoa don chua dat gia tri toi thieu (" + km.getDonToiThieu() + " d) de ap ma.", "MSG02");
        }

        BigDecimal soTienGiam;
        if (km.getLoaiGiam() == LoaiGiamGia.PHAN_TRAM) {
            soTienGiam = tong.multiply(km.getGiaTri()).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            if (km.getGiamToiDa() != null && km.getGiamToiDa().compareTo(BigDecimal.ZERO) > 0
                    && soTienGiam.compareTo(km.getGiamToiDa()) > 0) {
                soTienGiam = km.getGiamToiDa();
            }
        } else {
            soTienGiam = km.getGiaTri();
        }
        if (soTienGiam.compareTo(tong) > 0) {
            soTienGiam = tong;
        }
        BigDecimal tongSauGiam = tong.subtract(soTienGiam);
        return new ApDungKhuyenMaiResponse(km.getMaCode(), km.getTenChuongTrinh(), soTienGiam, tongSauGiam);
    }

    private void validateRequest(KhuyenMaiRequest req) {
        if (req.getNgayKetThuc().isBefore(req.getNgayBatDau())) {
            throw new ApiException("Ngay ket thuc phai sau hoac bang ngay bat dau.", "MSG02");
        }
        if (req.getLoaiGiam() == LoaiGiamGia.PHAN_TRAM && req.getGiaTri().compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new ApiException("Muc giam theo phan tram khong duoc vuot qua 100%.", "MSG02");
        }
    }

    private String chuanHoaCode(String raw) {
        return raw.trim().toUpperCase().replaceAll("\\s+", "");
    }

    private KhuyenMai timHoacLoi(Long maKM) {
        return khuyenMaiRepository.findById(maKM)
                .orElseThrow(() -> new ApiException("Khong tim thay ma khuyen mai.", "MSG02"));
    }

    private KhuyenMaiResponse toResponse(KhuyenMai km) {
        LocalDate homNay = LocalDate.now();
        boolean conHieuLuc = Boolean.TRUE.equals(km.getKichHoat())
                && !homNay.isBefore(km.getNgayBatDau())
                && !homNay.isAfter(km.getNgayKetThuc());
        return new KhuyenMaiResponse(
                km.getMaKM(),
                km.getMaCode(),
                km.getTenChuongTrinh(),
                km.getLoaiGiam(),
                km.getGiaTri(),
                km.getGiamToiDa(),
                km.getDonToiThieu(),
                km.getNgayBatDau(),
                km.getNgayKetThuc(),
                km.getKichHoat(),
                conHieuLuc,
                km.getMoTa()
        );
    }
}
