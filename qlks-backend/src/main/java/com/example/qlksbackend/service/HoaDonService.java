package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.ChiTietHoaDonAdminResponse;
import com.example.qlksbackend.dto.DatPhongDichVuItemResponse;
import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.DichVuSuDungResponse;
import com.example.qlksbackend.dto.DoanhThuResponse;
import com.example.qlksbackend.dto.HoaDonAdminResponse;
import com.example.qlksbackend.dto.HoaDonResponse;
import com.example.qlksbackend.dto.RevenueGrowthResponse;
import com.example.qlksbackend.dto.RevenueStatsResponse;
import com.example.qlksbackend.dto.ThemDichVuRequest;
import com.example.qlksbackend.dto.CheckOutSummaryResponse;
import com.example.qlksbackend.dto.ConfirmCheckOutRequest;
import com.example.qlksbackend.dto.ChiTietHoaDonItem;
import com.example.qlksbackend.dto.HoaDonChiTietResponse;
import com.example.qlksbackend.entity.*;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DatPhongDichVuRepository;
import com.example.qlksbackend.repository.DatPhongRepository;
import com.example.qlksbackend.repository.DichVuRepository;
import com.example.qlksbackend.repository.HoaDonRepository;
import com.example.qlksbackend.repository.PhongRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

/**
 * Nghiep vu Check-in / Check-out / Lap hoa don (Task Breakdown - Ngay 7).
 */
@Service
@RequiredArgsConstructor
public class HoaDonService {

    /** Thue GTGT ap dung cho tien phong + tien dich vu luc Quyet toan. */
    private static final BigDecimal THUE_SUAT = new BigDecimal("0.10");

    private final DatPhongRepository datPhongRepository;
    private final PhongRepository phongRepository;
    private final DichVuRepository dichVuRepository;
    private final DatPhongDichVuRepository datPhongDichVuRepository;
    private final HoaDonRepository hoaDonRepository;
    private final DatPhongService datPhongService;

    /**
     * Check-in: chi thuc hien duoc khi don da "Da xac nhan". Cap nhat Phong -> DANG_O
     */
    @Transactional
    public DatPhongResponse checkIn(Long maDatPhong) {
        DatPhong dat = timDonHoacLoi(maDatPhong);

        if (dat.getTrangThai() != TrangThaiDatPhong.DA_XAC_NHAN) {
            throw new ApiException("Chi Check-in duoc don da o trang thai Da xac nhan.", "MSG02");
        }

        Phong phong = dat.getPhong();
        LocalDateTime now = LocalDateTime.now();
        if (phong.getTrangThai() == TrangThaiPhong.DANG_DON ||
                datPhongRepository.existsByPhong_MaPhongAndTrangThaiIn(
                        phong.getMaPhong(), List.of(TrangThaiDatPhong.DA_CHECKIN))) {
            throw new ApiException("Phòng đang dọn hoặc đang có khách lưu trú.", "MSG02");
        }
        if (!now.isBefore(dat.getNgayGioTraDuKien())) {
            throw new ApiException("Đã quá giờ trả phòng dự kiến.", "MSG02");
        }
        if (now.isBefore(dat.getNgayGioNhanDuKien()) && datPhongRepository.existsTrungLichTruDonHienTai(
                phong.getMaPhong(), maDatPhong, now, dat.getNgayGioNhanDuKien(),
                List.of(TrangThaiDatPhong.DA_HUY, TrangThaiDatPhong.DA_CHECKOUT))) {
            throw new ApiException("Không thể nhận sớm vì phòng đã có lịch đặt khác.", "MSG02");
        }
        dat.setTrangThai(TrangThaiDatPhong.DA_CHECKIN);
        dat.setNgayGioCheckInThucTe(now);
        phong.setTrangThai(TrangThaiPhong.DANG_O);
        phongRepository.save(phong);

        datPhongRepository.save(dat);
        return datPhongService.toResponse(dat);
    }

    /** Ghi nhan 1 dich vu khach da dung trong luc dang luu tru (chi khi Da checkin). */
    @Transactional
    public void themDichVu(Long maDatPhong, ThemDichVuRequest req) {
        DatPhong dat = timDonHoacLoi(maDatPhong);

        if (dat.getTrangThai() != TrangThaiDatPhong.DA_CHECKIN) {
            throw new ApiException("Chi ghi nhan dich vu cho don dang luu tru (Da checkin).", "MSG02");
        }

        DichVu dichVu = dichVuRepository.findById(req.getMaDichVu())
                .orElseThrow(() -> new ApiException("Khong tim thay dich vu.", "MSG02"));

        DatPhongDichVu dpdv = DatPhongDichVu.builder()
                .datPhong(dat)
                .dichVu(dichVu)
                .soLuong(req.getSoLuong() != null ? req.getSoLuong() : 1)
                .donGiaLucDung(dichVu.getDonGia())
                .build();
        datPhongDichVuRepository.save(dpdv);
    }

    @Transactional(readOnly = true)
    public List<DatPhongDichVuItemResponse> danhSachDichVuDaDung(Long maDatPhong) {
        timDonHoacLoi(maDatPhong);
        return datPhongDichVuRepository.findByDatPhong_MaDatPhong(maDatPhong).stream()
                .map(d -> new DatPhongDichVuItemResponse(
                        d.getMaDPDV(),
                        d.getDichVu().getMaDV(),
                        d.getDichVu().getTenDichVu(),
                        d.getSoLuong(),
                        d.getDonGiaLucDung(),
                        d.getDonGiaLucDung().multiply(BigDecimal.valueOf(d.getSoLuong()))))
                .toList();
    }

    @Transactional
    public void xoaDichVuDaDung(Long maDatPhong, Long maDPDV) {
        DatPhong dat = timDonHoacLoi(maDatPhong);
        if (dat.getTrangThai() != TrangThaiDatPhong.DA_CHECKIN) {
            throw new ApiException("Chi duoc xoa dich vu khi don dang luu tru (Da checkin).", "MSG02");
        }
        DatPhongDichVu item = datPhongDichVuRepository.findById(maDPDV)
                .orElseThrow(() -> new ApiException("Khong tim thay dong dich vu da ghi nhan.", "MSG02"));
        if (!item.getDatPhong().getMaDatPhong().equals(maDatPhong)) {
            throw new ApiException("Dich vu khong thuoc don dat phong nay.", "MSG02");
        }
        datPhongDichVuRepository.delete(item);
    }

    @Transactional(readOnly = true)
    public HoaDonChiTietResponse layHoaDonChiTietTheoDatPhong(Long maDatPhong) {
        HoaDon hd = hoaDonRepository.findByDatPhong_MaDatPhong(maDatPhong)
                .orElseThrow(() -> new ApiException("Don nay chua co hoa don.", "MSG02"));
        DatPhong dat = hd.getDatPhong();
        List<DatPhongDichVu> dsDichVu = datPhongDichVuRepository.findByDatPhong_MaDatPhong(maDatPhong);
        LocalDateTime gioIn = dat.getNgayGioCheckInThucTe() != null ? dat.getNgayGioCheckInThucTe() : dat.getNgayGioNhanDuKien();
        LocalDateTime gioOut = dat.getNgayGioCheckOutThucTe() != null ? dat.getNgayGioCheckOutThucTe() : hd.getNgayLap();
        return toHoaDonChiTietResponse(hd, dsDichVu, gioIn, gioOut);
    }

    @Transactional(readOnly = true)
    public HoaDonChiTietResponse layHoaDonChiTietCuaKhachHang(String tenDangNhap, Long maDatPhong) {
        DatPhong dat = timDonHoacLoi(maDatPhong);
        if (dat.getKhachHang() == null || dat.getKhachHang().getTaiKhoan() == null
                || !tenDangNhap.equalsIgnoreCase(dat.getKhachHang().getTaiKhoan().getTenDangNhap())) {
            throw new ApiException("Ban khong co quyen xem hoa don nay.", "MSG02");
        }
        return layHoaDonChiTietTheoDatPhong(maDatPhong);
    }

    /**
     * Check-out: chi thuc hien duoc khi don dang "Da checkin". Tu tinh tien phong theo
     * gio/ngay LUU TRU THUC TE (tu luc Check-in den luc Check-out), cong don tien dich vu
     * da dung, lap Hoa don. Phong chuyen sang DANG_DON (can don truoc khi cho khach moi).
     * (Task Breakdown - Ngay 7)
     */
    @Transactional
    public HoaDonResponse checkOut(Long maDatPhong) {
        return checkOut(maDatPhong, LocalDateTime.now());
    }

    HoaDonResponse checkOut(Long maDatPhong, LocalDateTime gioCheckOut) {
        DatPhong dat = timDonHoacLoi(maDatPhong);

        if (dat.getTrangThai() != TrangThaiDatPhong.DA_CHECKIN) {
            throw new ApiException("Chi Check-out duoc don dang luu tru (Da checkin).", "MSG02");
        }
        if (hoaDonRepository.existsByDatPhong_MaDatPhong(maDatPhong)) {
            throw new ApiException("Don nay da duoc lap hoa don truoc do.", "MSG02");
        }

        LocalDateTime gioCheckIn = dat.getNgayGioCheckInThucTe();
        dat.setNgayGioCheckOutThucTe(gioCheckOut);
        dat.setTrangThai(TrangThaiDatPhong.DA_CHECKOUT);

        BigDecimal tienPhong = tinhTienPhong(dat, gioCheckIn, gioCheckOut);

        List<DatPhongDichVu> dsDichVuDaDung = datPhongDichVuRepository.findByDatPhong_MaDatPhong(maDatPhong);
        BigDecimal tienDichVu = dsDichVuDaDung.stream()
                .map(d -> d.getDonGiaLucDung().multiply(BigDecimal.valueOf(d.getSoLuong())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal tongTien = tienPhong.add(tienDichVu);

        HoaDon hoaDon = HoaDon.builder()
                .datPhong(dat)
                .tienPhong(tienPhong)
                .tienDichVu(tienDichVu)
                .tongTien(tongTien)
                .build();
        hoaDonRepository.save(hoaDon);
        datPhongRepository.save(dat);

        Phong phong = dat.getPhong();
        phong.setTrangThai(TrangThaiPhong.DANG_DON);
        phongRepository.save(phong);

        return toHoaDonResponse(hoaDon, dsDichVuDaDung);
    }

    /**
     * Xem truoc so tien phai thanh toan (Task Breakdown - Ngay 7 mo rong).
     * Tinh "tam tinh" voi ngay gio Check-out = thoi diem HIEN TAI (LocalDateTime.now()),
     * KHONG doi hoi phai den dung/qua "Ngay gio tra du kien" moi xem duoc - khach co the
     * tra phong va quyet toan som hon du kien binh thuong, chi tinh tien theo thoi gian
     * luu tru THUC TE (tu luc Check-in den luc bam Quyet toan).
     */
    @Transactional(readOnly = true)
    public CheckOutSummaryResponse tinhQuyetToanTamTinh(Long maDatPhong) {
        DatPhong dat = timDonHoacLoi(maDatPhong);

        if (dat.getTrangThai() != TrangThaiDatPhong.DA_CHECKIN) {
            throw new ApiException("Chi xem duoc quyet toan cho don dang luu tru (Da checkin).", "MSG02");
        }

        BigDecimal tienPhong = tinhTienPhong(dat, dat.getNgayGioCheckInThucTe(), LocalDateTime.now());
        BigDecimal tienDichVu = tongTienDichVu(datPhongDichVuRepository.findByDatPhong_MaDatPhong(maDatPhong));
        BigDecimal thue = tinhThue(tienPhong, tienDichVu);
        BigDecimal tongTien = tienPhong.add(tienDichVu).add(thue);

        return new CheckOutSummaryResponse(tienPhong, tienDichVu, thue, tongTien);
    }

    /**
     * Le tan xac nhan Quyet toan/Check-out: chon hinh thuc thanh toan, ap dung chiet khau (neu co),
     * tu dong cong thue GTGT 10%, lap Hoa don day du va chuyen Phong sang DANG_DON.
     * (Task Breakdown - Ngay 7 mo rong)
     */
    @Transactional
    public HoaDonChiTietResponse xacNhanCheckOut(Long maDatPhong, ConfirmCheckOutRequest req) {
        DatPhong dat = timDonHoacLoi(maDatPhong);

        if (dat.getTrangThai() != TrangThaiDatPhong.DA_CHECKIN) {
            throw new ApiException("Chi Check-out duoc don dang luu tru (Da checkin).", "MSG02");
        }
        if (hoaDonRepository.existsByDatPhong_MaDatPhong(maDatPhong)) {
            throw new ApiException("Don nay da duoc lap hoa don truoc do.", "MSG02");
        }

        HinhThucThanhToan hinhThuc = parseHinhThucThanhToan(req.getHinhThucThanhToan());
        BigDecimal giamGia = req.getGiamGia() != null ? req.getGiamGia() : BigDecimal.ZERO;

        LocalDateTime gioCheckIn = dat.getNgayGioCheckInThucTe();
        LocalDateTime gioCheckOut = LocalDateTime.now();
        dat.setNgayGioCheckOutThucTe(gioCheckOut);
        dat.setTrangThai(TrangThaiDatPhong.DA_CHECKOUT);

        BigDecimal tienPhong = tinhTienPhong(dat, gioCheckIn, gioCheckOut);
        List<DatPhongDichVu> dsDichVu = datPhongDichVuRepository.findByDatPhong_MaDatPhong(maDatPhong);
        BigDecimal tienDichVu = tongTienDichVu(dsDichVu);
        BigDecimal thueVat = tinhThue(tienPhong, tienDichVu);

        BigDecimal tongThanhToan = tienPhong.add(tienDichVu).add(thueVat).subtract(giamGia);
        if (tongThanhToan.signum() < 0) {
            tongThanhToan = BigDecimal.ZERO;
        }

        HoaDon hoaDon = HoaDon.builder()
                .datPhong(dat)
                .tienPhong(tienPhong)
                .tienDichVu(tienDichVu)
                .thueVat(thueVat)
                .giamGia(giamGia)
                .hinhThucThanhToan(hinhThuc)
                .tongTien(tongThanhToan)
                .build();
        hoaDonRepository.save(hoaDon);
        datPhongRepository.save(dat);

        Phong phong = dat.getPhong();
        phong.setTrangThai(TrangThaiPhong.DANG_DON);
        phongRepository.save(phong);

        return toHoaDonChiTietResponse(hoaDon, dsDichVu, gioCheckIn, gioCheckOut);
    }

    /** Xem lai hoa don cua 1 don da Check-out. */
    @Transactional(readOnly = true)
    public HoaDonResponse layHoaDonTheoDatPhong(Long maDatPhong) {
        HoaDon hoaDon = hoaDonRepository.findByDatPhong_MaDatPhong(maDatPhong)
                .orElseThrow(() -> new ApiException("Don nay chua co hoa don.", "MSG02"));
        List<DatPhongDichVu> ds = datPhongDichVuRepository.findByDatPhong_MaDatPhong(maDatPhong);
        return toHoaDonResponse(hoaDon, ds);
    }

    /**
     * Thong ke doanh thu theo khoang thoi gian.
     * Tra ve danh sach hoa don va cac tong tien phong / dich vu / doanh thu.
     */
    @Transactional(readOnly = true)
    public DoanhThuResponse tinhDoanhThu(LocalDate tuNgay, LocalDate denNgay) {
        if (tuNgay == null || denNgay == null) {
            throw new ApiException("Vui long nhap day du tu ngay va den ngay.", "MSG02");
        }
        if (tuNgay.isAfter(denNgay)) {
            throw new ApiException("Tu ngay phai truoc hoac bang den ngay.", "MSG02");
        }

        LocalDateTime batDau = tuNgay.atStartOfDay();
        LocalDateTime ketThuc = denNgay.atTime(LocalTime.MAX);

        List<HoaDon> dsHoaDon = hoaDonRepository.findByNgayLapBetweenOrderByNgayLapDesc(batDau, ketThuc);

        BigDecimal tongDoanhThu = BigDecimal.ZERO;
        BigDecimal tongTienPhong = BigDecimal.ZERO;
        BigDecimal tongTienDichVu = BigDecimal.ZERO;

        for (HoaDon hd : dsHoaDon) {
            tongDoanhThu = tongDoanhThu.add(hd.getTongTien());
            tongTienPhong = tongTienPhong.add(hd.getTienPhong());
            tongTienDichVu = tongTienDichVu.add(hd.getTienDichVu());
        }

        List<HoaDonResponse> dsResponse = dsHoaDon.stream()
                .map(hd -> toHoaDonResponse(hd, datPhongDichVuRepository.findByDatPhong_MaDatPhong(
                        hd.getDatPhong().getMaDatPhong())))
                .toList();

        return new DoanhThuResponse(
                tuNgay,
                denNgay,
                dsHoaDon.size(),
                tongDoanhThu,
                tongTienPhong,
                tongTienDichVu,
                dsResponse
        );
    }

    /**
     * QL - Admin: danh sach hoa don theo khoang thoi gian, dung cho bang Folio
     * o trang Bao cao doanh thu (GET /api/admin/hoa-don).
     */
    @Transactional(readOnly = true)
    public List<HoaDonAdminResponse> layDanhSachHoaDonAdmin(LocalDate tuNgay, LocalDate denNgay) {
        return timHoaDonTrongKhoang(tuNgay, denNgay).stream()
                .map(this::toHoaDonAdminResponse)
                .toList();
    }

    /**
     * QL - Admin: cac chi so tong hop hien thi tren the metric dau trang
     * Bao cao doanh thu (GET /api/admin/revenue-stats).
     */
    @Transactional(readOnly = true)
    public RevenueStatsResponse layThongKeDoanhThuAdmin(LocalDate tuNgay, LocalDate denNgay) {
        List<HoaDon> dsHoaDon = timHoaDonTrongKhoang(tuNgay, denNgay);

        BigDecimal tongDoanhThu = BigDecimal.ZERO;
        BigDecimal doanhThuPhong = BigDecimal.ZERO;
        BigDecimal doanhThuDichVu = BigDecimal.ZERO;
        for (HoaDon hd : dsHoaDon) {
            tongDoanhThu = tongDoanhThu.add(hd.getTongTien());
            doanhThuPhong = doanhThuPhong.add(hd.getTienPhong());
            doanhThuDichVu = doanhThuDichVu.add(hd.getTienDichVu());
        }

        return new RevenueStatsResponse(tongDoanhThu, doanhThuPhong, doanhThuDichVu, dsHoaDon.size());
    }

    /**
     * QL - Admin: doanh thu tung ngay trong 7 ngay gan nhat (tinh ca hom nay) va
     * % tang truong so voi 7 ngay lien truoc do, dung cho khoi "Tang truong
     * Doanh thu" o Dashboard tong quan Admin.
     */
    @Transactional(readOnly = true)
    public RevenueGrowthResponse layTangTruongDoanhThu7Ngay() {
        LocalDate homNay = LocalDate.now();
        LocalDate ngayBatDauTuanNay = homNay.minusDays(6);
        LocalDate ngayBatDauTuanTruoc = ngayBatDauTuanNay.minusDays(7);
        LocalDate ngayKetThucTuanTruoc = ngayBatDauTuanNay.minusDays(1);

        List<HoaDon> dsHoaDon14Ngay = timHoaDonTrongKhoang(ngayBatDauTuanTruoc, homNay);

        List<RevenueGrowthResponse.DiemDoanhThuNgay> danhSachNgay = new java.util.ArrayList<>();
        BigDecimal tongTuanNay = BigDecimal.ZERO;
        BigDecimal tongTuanTruoc = BigDecimal.ZERO;

        for (int i = 0; i < 7; i++) {
            LocalDate ngay = ngayBatDauTuanNay.plusDays(i);
            BigDecimal doanhThuNgay = dsHoaDon14Ngay.stream()
                    .filter(hd -> !hd.getNgayLap().toLocalDate().isBefore(ngay)
                            && !hd.getNgayLap().toLocalDate().isAfter(ngay))
                    .map(HoaDon::getTongTien)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            danhSachNgay.add(new RevenueGrowthResponse.DiemDoanhThuNgay(ngay, doanhThuNgay));
            tongTuanNay = tongTuanNay.add(doanhThuNgay);
        }

        for (HoaDon hd : dsHoaDon14Ngay) {
            LocalDate ngayLap = hd.getNgayLap().toLocalDate();
            if (!ngayLap.isBefore(ngayBatDauTuanTruoc) && !ngayLap.isAfter(ngayKetThucTuanTruoc)) {
                tongTuanTruoc = tongTuanTruoc.add(hd.getTongTien());
            }
        }

        BigDecimal phanTramTangTruong;
        if (tongTuanTruoc.compareTo(BigDecimal.ZERO) > 0) {
            phanTramTangTruong = tongTuanNay.subtract(tongTuanTruoc)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(tongTuanTruoc, 1, RoundingMode.HALF_UP);
        } else {
            phanTramTangTruong = tongTuanNay.compareTo(BigDecimal.ZERO) > 0
                    ? BigDecimal.valueOf(100)
                    : BigDecimal.ZERO;
        }

        return new RevenueGrowthResponse(danhSachNgay, phanTramTangTruong);
    }

    private List<HoaDon> timHoaDonTrongKhoang(LocalDate tuNgay, LocalDate denNgay) {
        if (tuNgay == null || denNgay == null) {
            throw new ApiException("Vui long nhap day du tu ngay va den ngay.", "MSG02");
        }
        if (tuNgay.isAfter(denNgay)) {
            throw new ApiException("Tu ngay phai truoc hoac bang den ngay.", "MSG02");
        }
        return hoaDonRepository.findByNgayLapBetweenOrderByNgayLapDesc(
                tuNgay.atStartOfDay(), denNgay.atTime(LocalTime.MAX));
    }

    private HoaDonAdminResponse toHoaDonAdminResponse(HoaDon hd) {
        DatPhong dat = hd.getDatPhong();
        String tenKhach = dat.getKhachHang() != null ? dat.getKhachHang().getHoTen() : dat.getHoTenKhach();
        List<DatPhongDichVu> dsDichVu = datPhongDichVuRepository.findByDatPhong_MaDatPhong(dat.getMaDatPhong());

        List<ChiTietHoaDonAdminResponse> chiTiet = dsDichVu.stream()
                .map(d -> new ChiTietHoaDonAdminResponse(
                        d.getMaDPDV(),
                        d.getDichVu().getTenDichVu(),
                        d.getSoLuong(),
                        d.getDonGiaLucDung(),
                        d.getDonGiaLucDung().multiply(BigDecimal.valueOf(d.getSoLuong()))))
                .toList();

        return new HoaDonAdminResponse(
                hd.getMaHD(),
                dat.getMaDatPhong(),
                tenKhach,
                dat.getPhong().getSoPhong(),
                dat.getNgayGioCheckInThucTe(),
                dat.getNgayGioCheckOutThucTe(),
                hd.getTienPhong(),
                hd.getTienDichVu(),
                hd.getThueVat(),
                hd.getGiamGia(),
                hd.getTongTien(),
                hd.getNgayLap(),
                hd.getHinhThucThanhToan(),
                chiTiet
        );
    }

    // ---------------------------------------------------------------------

    /**
     * Tinh tien phong = don gia LoaiPhong (theo Hinh thuc thue) x so don vi thoi gian
     * luu tru THUC TE, lam tron LEN (o du 1 phut cung tinh du 1 gio/ngay).
     */
    private BigDecimal tinhTienPhong(DatPhong dat, LocalDateTime gioCheckIn, LocalDateTime gioCheckOut) {
        LoaiPhong loaiPhong = dat.getPhong().getLoaiPhong();
        long soPhut = Math.max(1, Duration.between(gioCheckIn, gioCheckOut).toMinutes());

        if (dat.getHinhThucThue() == HinhThucThue.THEO_GIO) {
            long soGio = (soPhut + 59) / 60; // lam tron len
            return loaiPhong.getGiaTheoGio().multiply(BigDecimal.valueOf(Math.max(1, soGio)));
        }
        long soNgay = (soPhut + 24 * 60 - 1) / (24 * 60); // lam tron len
        return loaiPhong.getGiaTheoNgay().multiply(BigDecimal.valueOf(Math.max(1, soNgay)));
    }

    private HoaDonResponse toHoaDonResponse(HoaDon hd, List<DatPhongDichVu> dsDichVu) {
        DatPhong dat = hd.getDatPhong();
        String tenKhach = dat.getKhachHang() != null ? dat.getKhachHang().getHoTen() : dat.getHoTenKhach();

        List<DichVuSuDungResponse> danhSach = dsDichVu.stream()
                .map(d -> new DichVuSuDungResponse(
                        d.getDichVu().getTenDichVu(),
                        d.getSoLuong(),
                        d.getDonGiaLucDung(),
                        d.getDonGiaLucDung().multiply(BigDecimal.valueOf(d.getSoLuong()))))
                .toList();

        return new HoaDonResponse(
                hd.getMaHD(),
                dat.getMaDatPhong(),
                dat.getPhong().getSoPhong(),
                tenKhach,
                hd.getTienPhong(),
                hd.getTienDichVu(),
                hd.getTongTien(),
                hd.getNgayLap(),
                danhSach
        );
    }

    private BigDecimal tongTienDichVu(List<DatPhongDichVu> dsDichVu) {
        return dsDichVu.stream()
                .map(d -> d.getDonGiaLucDung().multiply(BigDecimal.valueOf(d.getSoLuong())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal tinhThue(BigDecimal tienPhong, BigDecimal tienDichVu) {
        return tienPhong.add(tienDichVu).multiply(THUE_SUAT).setScale(0, RoundingMode.HALF_UP);
    }

    private HinhThucThanhToan parseHinhThucThanhToan(String raw) {
        try {
            return HinhThucThanhToan.valueOf(raw.trim().toUpperCase());
        } catch (Exception ex) {
            throw new ApiException("Hinh thuc thanh toan khong hop le (TIEN_MAT/CHUYEN_KHOAN/THE).", "MSG02");
        }
    }

    /** Mo ta dong "Tien phong" trong Hoa don, vd "Tien phong (2 dem)" hoac "Tien phong (5 gio)". */
    private HoaDonChiTietResponse toHoaDonChiTietResponse(HoaDon hd, List<DatPhongDichVu> dsDichVu,
                                                          LocalDateTime gioCheckIn, LocalDateTime gioCheckOut) {
        DatPhong dat = hd.getDatPhong();
        String tenKhach = dat.getKhachHang() != null ? dat.getKhachHang().getHoTen() : dat.getHoTenKhach();

        long soPhut = Math.max(1, Duration.between(gioCheckIn, gioCheckOut).toMinutes());
        long soDonVi;
        String donVi;
        if (dat.getHinhThucThue() == HinhThucThue.THEO_GIO) {
            soDonVi = Math.max(1, (soPhut + 59) / 60);
            donVi = "giờ";
        } else {
            soDonVi = Math.max(1, (soPhut + 24 * 60 - 1) / (24 * 60));
            donVi = "đêm";
        }
        BigDecimal donGiaPhong = soDonVi > 0
                ? hd.getTienPhong().divide(BigDecimal.valueOf(soDonVi), 0, RoundingMode.HALF_UP)
                : hd.getTienPhong();

        List<ChiTietHoaDonItem> chiTiet = new java.util.ArrayList<>();
        chiTiet.add(new ChiTietHoaDonItem(
                0L,
                "Tiền phòng " + dat.getPhong().getSoPhong() + " (" + soDonVi + " " + donVi + ")",
                (int) soDonVi,
                donGiaPhong,
                hd.getTienPhong()));

        long idx = 1;
        for (DatPhongDichVu d : dsDichVu) {
            chiTiet.add(new ChiTietHoaDonItem(
                    idx++,
                    d.getDichVu().getTenDichVu(),
                    d.getSoLuong(),
                    d.getDonGiaLucDung(),
                    d.getDonGiaLucDung().multiply(BigDecimal.valueOf(d.getSoLuong()))));
        }

        return new HoaDonChiTietResponse(
                hd.getMaHD(),
                dat.getMaDatPhong(),
                tenKhach,
                dat.getPhong().getSoPhong(),
                gioCheckIn,
                gioCheckOut,
                hd.getTienPhong(),
                hd.getTienDichVu(),
                hd.getThueVat(),
                hd.getGiamGia(),
                hd.getTongTien(),
                hd.getNgayLap(),
                hd.getHinhThucThanhToan(),
                chiTiet);
    }

    private DatPhong timDonHoacLoi(Long maDatPhong) {
        return datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));
    }
}