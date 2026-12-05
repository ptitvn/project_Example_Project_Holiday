package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.KhachHangCrmResponse;
import com.example.qlksbackend.dto.LoaiPhongResponse;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.dto.TongQuanVanHanhResponse;
import com.example.qlksbackend.entity.*;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

/**
 * Nghiep vu van hanh nang cao:
 * - Tim kiem phong theo khoang ngay gio + hang phong + suc chua + gia toi da
 * - Tong quan van hanh thoi gian thuc (Dashboard KPIs + Nhat ky hoat dong that)
 * - Danh ba Khach hang CRM & Phan hang chi tieu
 */
@Service
@RequiredArgsConstructor
public class VanHanhNangCaoService {

    private static final List<TrangThaiDatPhong> TRANG_THAI_KHONG_CHAN =
            List.of(TrangThaiDatPhong.DA_HUY, TrangThaiDatPhong.DA_CHECKOUT);

    private final PhongRepository phongRepository;
    private final DatPhongRepository datPhongRepository;
    private final HoaDonRepository hoaDonRepository;
    private final KhachHangRepository khachHangRepository;
    private final DanhGiaRepository danhGiaRepository;
    private final DatPhongService datPhongService;

    @Transactional(readOnly = true)
    public List<PhongResponse> timKiemPhongNangCao(
            String soPhong,
            TrangThaiPhong trangThai,
            Long maLoaiPhong,
            Integer soNguoi,
            BigDecimal giaToiDa,
            LocalDateTime ngayGioNhan,
            LocalDateTime ngayGioTra) {

        if ((ngayGioNhan != null && ngayGioTra == null) || (ngayGioNhan == null && ngayGioTra != null)) {
            throw new ApiException("Vui long chon day du ca ngay gio nhan va ngay gio tra.", "MSG02");
        }
        if (ngayGioNhan != null && !ngayGioTra.isAfter(ngayGioNhan)) {
            throw new ApiException("Ngay gio tra phai sau ngay gio nhan.", "MSG02");
        }

        List<Phong> tatCa = phongRepository.findAll();
        return tatCa.stream()
                .filter(p -> {
                    if (StringUtils.hasText(soPhong)
                            && !p.getSoPhong().toLowerCase().contains(soPhong.trim().toLowerCase())) {
                        return false;
                    }
                    // Neu loc theo khoang ngay gio thi kiem tra lich trung thay vi chi nhin trangThai hien tai
                    if (ngayGioNhan != null) {
                        if (p.getTrangThai() == TrangThaiPhong.DANG_DON && trangThai == TrangThaiPhong.TRONG) {
                            // Van cho phep dat cho tuong lai neu khong trung lich, tru khi dang co khach trung gio
                        }
                        if (datPhongRepository.existsTrungLich(p.getMaPhong(), ngayGioNhan, ngayGioTra, TRANG_THAI_KHONG_CHAN)) {
                            return false;
                        }
                    } else if (trangThai != null && p.getTrangThai() != trangThai) {
                        return false;
                    }
                    LoaiPhong lp = p.getLoaiPhong();
                    if (maLoaiPhong != null && !lp.getMaLoaiPhong().equals(maLoaiPhong)) {
                        return false;
                    }
                    if (soNguoi != null && soNguoi > 0 && lp.getSucChua() != null && lp.getSucChua() < soNguoi) {
                        return false;
                    }
                    if (giaToiDa != null && giaToiDa.compareTo(BigDecimal.ZERO) > 0
                            && lp.getGiaTheoNgay().compareTo(giaToiDa) > 0) {
                        return false;
                    }
                    return true;
                })
                .sorted(Comparator.comparing(Phong::getSoPhong))
                .map(this::toPhongResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TongQuanVanHanhResponse layTongQuanVanHanh() {
        List<Phong> dsPhong = phongRepository.findAll();
        int tongSoPhong = dsPhong.size();
        int phongTrong = (int) dsPhong.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.TRONG).count();
        int phongDaDat = (int) dsPhong.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.DA_DAT).count();
        int phongDangO = (int) dsPhong.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.DANG_O).count();
        int phongDangDon = (int) dsPhong.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.DANG_DON).count();
        int congSuat = tongSoPhong > 0 ? Math.round((phongDangO * 100.0f) / tongSoPhong) : 0;

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime in24h = now.plusHours(24);
        LocalDate homNay = now.toLocalDate();

        List<DatPhong> dsDatPhong = datPhongRepository.findAllByOrderByNgayTaoDesc();
        int donChoXacNhan = (int) dsDatPhong.stream()
                .filter(d -> d.getTrangThai() == TrangThaiDatPhong.CHO_XAC_NHAN).count();
        int khachSapDen24h = (int) dsDatPhong.stream()
                .filter(d -> d.getTrangThai() == TrangThaiDatPhong.CHO_XAC_NHAN
                        || d.getTrangThai() == TrangThaiDatPhong.DA_XAC_NHAN)
                .filter(d -> !d.getNgayGioNhanDuKien().isBefore(now.minusHours(2))
                        && !d.getNgayGioNhanDuKien().isAfter(in24h))
                .count();
        int khachDangLuuTru = (int) dsDatPhong.stream()
                .filter(d -> d.getTrangThai() == TrangThaiDatPhong.DA_CHECKIN).count();
        int khachSapTraHomNay = (int) dsDatPhong.stream()
                .filter(d -> d.getTrangThai() == TrangThaiDatPhong.DA_CHECKIN)
                .filter(d -> !d.getNgayGioTraDuKien().toLocalDate().isAfter(homNay))
                .count();

        List<HoaDon> hoaDonHomNay = hoaDonRepository.findByNgayLapBetweenOrderByNgayLapDesc(
                homNay.atStartOfDay(), homNay.atTime(LocalTime.MAX));
        BigDecimal doanhThuHomNay = hoaDonHomNay.stream()
                .map(HoaDon::getTongTien).reduce(BigDecimal.ZERO, BigDecimal::add);

        LocalDate dauThang = homNay.withDayOfMonth(1);
        List<HoaDon> hoaDonThang = hoaDonRepository.findByNgayLapBetweenOrderByNgayLapDesc(
                dauThang.atStartOfDay(), homNay.atTime(LocalTime.MAX));
        BigDecimal doanhThuThangNay = hoaDonThang.stream()
                .map(HoaDon::getTongTien).reduce(BigDecimal.ZERO, BigDecimal::add);

        List<DanhGia> dsDanhGia = danhGiaRepository.findAllByOrderByNgayDanhGiaDesc();
        long tongSoDanhGia = dsDanhGia.size();
        double diemTB = tongSoDanhGia > 0
                ? BigDecimal.valueOf(dsDanhGia.stream().mapToInt(DanhGia::getSoSao).average().orElse(0.0))
                        .setScale(1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        List<TongQuanVanHanhResponse.HoatDongGanDayItem> hoatDong = new ArrayList<>();
        for (DatPhong d : dsDatPhong.stream().limit(10).toList()) {
            String tenKhach = d.getKhachHang() != null ? d.getKhachHang().getHoTen() : d.getHoTenKhach();
            String soPhong = d.getPhong().getSoPhong();
            if (d.getTrangThai() == TrangThaiDatPhong.DA_CHECKOUT && d.getNgayGioCheckOutThucTe() != null) {
                hoatDong.add(new TongQuanVanHanhResponse.HoatDongGanDayItem(
                        "CHECK_OUT",
                        "Trả phòng P." + soPhong,
                        "Khách " + tenKhach + " đã hoàn tất quyết toán.",
                        d.getNgayGioCheckOutThucTe()));
            } else if (d.getTrangThai() == TrangThaiDatPhong.DA_CHECKIN && d.getNgayGioCheckInThucTe() != null) {
                hoatDong.add(new TongQuanVanHanhResponse.HoatDongGanDayItem(
                        "CHECK_IN",
                        "Nhận phòng P." + soPhong,
                        "Khách " + tenKhach + " đang lưu trú.",
                        d.getNgayGioCheckInThucTe()));
            } else {
                hoatDong.add(new TongQuanVanHanhResponse.HoatDongGanDayItem(
                        "DAT_PHONG",
                        "Đơn phòng P." + soPhong + " (" + d.getTrangThai().name() + ")",
                        "Khách " + tenKhach + " • " + (d.getHinhThucThue() == HinhThucThue.THEO_GIO ? "Theo giờ" : "Theo ngày"),
                        d.getNgayTao()));
            }
        }
        for (DanhGia dg : dsDanhGia.stream().limit(4).toList()) {
            String tenKhach = dg.getDatPhong().getKhachHang() != null
                    ? dg.getDatPhong().getKhachHang().getHoTen()
                    : dg.getDatPhong().getHoTenKhach();
            hoatDong.add(new TongQuanVanHanhResponse.HoatDongGanDayItem(
                    "DANH_GIA",
                    "Đánh giá " + dg.getSoSao() + "★ — P." + dg.getDatPhong().getPhong().getSoPhong(),
                    tenKhach + ": \"" + (dg.getNhanXet() != null ? dg.getNhanXet() : "") + "\"",
                    dg.getNgayDanhGia()));
        }
        hoatDong.sort(Comparator.comparing(TongQuanVanHanhResponse.HoatDongGanDayItem::getThoiGian,
                Comparator.nullsLast(Comparator.reverseOrder())));
        List<TongQuanVanHanhResponse.HoatDongGanDayItem> topHoatDong = hoatDong.stream().limit(8).toList();

        return new TongQuanVanHanhResponse(
                tongSoPhong, phongTrong, phongDaDat, phongDangO, phongDangDon, congSuat,
                donChoXacNhan, khachSapDen24h, khachDangLuuTru, khachSapTraHomNay,
                doanhThuHomNay, doanhThuThangNay, diemTB, tongSoDanhGia,
                topHoatDong
        );
    }

    @Transactional(readOnly = true)
    public List<KhachHangCrmResponse> danhBaKhachHang() {
        List<KhachHang> thanhViens = khachHangRepository.findAll();
        List<DatPhong> tatCaDon = datPhongRepository.findAllByOrderByNgayTaoDesc();
        List<HoaDon> tatCaHoaDon = hoaDonRepository.findAll();

        Map<Long, BigDecimal> mapHoaDonTheoDon = new HashMap<>();
        for (HoaDon hd : tatCaHoaDon) {
            mapHoaDonTheoDon.put(hd.getDatPhong().getMaDatPhong(), hd.getTongTien());
        }

        List<KhachHangCrmResponse> ketQua = new ArrayList<>();

        // 1. Khach hang thanh vien da dang ky
        for (KhachHang kh : thanhViens) {
            List<DatPhong> donCuaKhach = tatCaDon.stream()
                    .filter(d -> d.getKhachHang() != null && d.getKhachHang().getMaKH().equals(kh.getMaKH()))
                    .toList();
            int soLan = (int) donCuaKhach.stream()
                    .filter(d -> d.getTrangThai() != TrangThaiDatPhong.DA_HUY)
                    .count();
            BigDecimal chiTieu = donCuaKhach.stream()
                    .map(d -> mapHoaDonTheoDon.getOrDefault(d.getMaDatPhong(), BigDecimal.ZERO))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            LocalDateTime ganNhat = donCuaKhach.stream()
                    .map(DatPhong::getNgayTao)
                    .filter(Objects::nonNull)
                    .max(LocalDateTime::compareTo)
                    .orElse(null);

            ketQua.add(new KhachHangCrmResponse(
                    "KH-" + kh.getMaKH(),
                    kh.getMaKH(),
                    "THANH_VIEN",
                    kh.getHoTen(),
                    kh.getSoDienThoai(),
                    kh.getEmail(),
                    kh.getCmndCccd(),
                    soLan,
                    chiTieu,
                    tinhHangThanhVien(chiTieu, soLan),
                    ganNhat
            ));
        }

        // 2. Khach vang lai gom nhom theo So dien thoai
        Map<String, List<DatPhong>> nhomVangLai = new LinkedHashMap<>();
        for (DatPhong d : tatCaDon) {
            if (d.getKhachHang() == null && StringUtils.hasText(d.getSoDienThoaiKhach())) {
                String sdt = d.getSoDienThoaiKhach().trim();
                nhomVangLai.computeIfAbsent(sdt, k -> new ArrayList<>()).add(d);
            }
        }
        for (Map.Entry<String, List<DatPhong>> entry : nhomVangLai.entrySet()) {
            String sdt = entry.getKey();
            List<DatPhong> ds = entry.getValue();
            String hoTen = ds.get(0).getHoTenKhach();
            int soLan = (int) ds.stream().filter(d -> d.getTrangThai() != TrangThaiDatPhong.DA_HUY).count();
            BigDecimal chiTieu = ds.stream()
                    .map(d -> mapHoaDonTheoDon.getOrDefault(d.getMaDatPhong(), BigDecimal.ZERO))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            LocalDateTime ganNhat = ds.stream()
                    .map(DatPhong::getNgayTao)
                    .filter(Objects::nonNull)
                    .max(LocalDateTime::compareTo)
                    .orElse(null);

            ketQua.add(new KhachHangCrmResponse(
                    "VL-" + sdt,
                    null,
                    "VANG_LAI",
                    hoTen,
                    sdt,
                    null,
                    null,
                    soLan,
                    chiTieu,
                    tinhHangThanhVien(chiTieu, soLan),
                    ganNhat
            ));
        }

        ketQua.sort(Comparator.comparing(KhachHangCrmResponse::getTongChiTieu).reversed());
        return ketQua;
    }

    @Transactional(readOnly = true)
    public List<DatPhongResponse> lichSuDatPhongTheoKhach(Long maKH, String soDienThoai) {
        return datPhongRepository.findAllByOrderByNgayTaoDesc().stream()
                .filter(d -> {
                    if (maKH != null) {
                        return d.getKhachHang() != null && d.getKhachHang().getMaKH().equals(maKH);
                    }
                    if (StringUtils.hasText(soDienThoai)) {
                        return d.getKhachHang() == null
                                && soDienThoai.trim().equals(d.getSoDienThoaiKhach() != null ? d.getSoDienThoaiKhach().trim() : "");
                    }
                    return false;
                })
                .map(datPhongService::toResponse)
                .toList();
    }

    private String tinhHangThanhVien(BigDecimal chiTieu, int soLan) {
        if (chiTieu.compareTo(new BigDecimal("10000000")) >= 0 || soLan >= 8) {
            return "KIM_CUONG";
        }
        if (chiTieu.compareTo(new BigDecimal("4000000")) >= 0 || soLan >= 4) {
            return "VANG";
        }
        if (chiTieu.compareTo(new BigDecimal("1000000")) >= 0 || soLan >= 2) {
            return "THAN_THIET";
        }
        return "MOI";
    }

    private PhongResponse toPhongResponse(Phong p) {
        LoaiPhong lp = p.getLoaiPhong();
        LoaiPhongResponse lpRes = new LoaiPhongResponse(
                lp.getMaLoaiPhong(), lp.getTenLoaiPhong(), lp.getGiaTheoGio(),
                lp.getGiaTheoNgay(), lp.getSucChua(), lp.getMoTa());
        return new PhongResponse(p.getMaPhong(), p.getSoPhong(), p.getTang(), p.getTrangThai(), lpRes);
    }
}
