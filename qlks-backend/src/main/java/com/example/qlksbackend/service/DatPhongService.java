package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DatPhongOnlineRequest;
import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.DatPhongTaiQuayRequest;
import com.example.qlksbackend.dto.DoiPhongRequest;
import com.example.qlksbackend.dto.GiaHanLuuTruRequest;
import com.example.qlksbackend.dto.LoaiPhongResponse;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.entity.DatPhong;
import com.example.qlksbackend.entity.KhachHang;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DatPhongRepository;
import com.example.qlksbackend.repository.KhachHangRepository;
import com.example.qlksbackend.repository.PhongRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Nghiep vu Dat phong:
 * - Ngay 5: logic kiem tra trung lich (Validate Room Availability).
 * - Ngay 6: API dat phong online (Khach hang) va tai quay (Le tan), xem/huy don cua Khach hang.
 */
@Service
@RequiredArgsConstructor
public class DatPhongService {

    private static final List<TrangThaiDatPhong> TRANG_THAI_KHONG_CHAN =
            List.of(TrangThaiDatPhong.DA_HUY, TrangThaiDatPhong.DA_CHECKOUT);

    /** Cac trang thai con co the huy duoc (chua nhan phong). */
    private static final List<TrangThaiDatPhong> TRANG_THAI_DUOC_HUY =
            List.of(TrangThaiDatPhong.CHO_XAC_NHAN, TrangThaiDatPhong.DA_XAC_NHAN);

    private final DatPhongRepository datPhongRepository;
    private final PhongRepository phongRepository;
    private final KhachHangRepository khachHangRepository;

    /**
     * Tra ve true neu phong CON TRONG (co the dat) trong khoang [ngayGioNhan, ngayGioTra).
     * (Task Breakdown - Ngay 5)
     */
    @Transactional(readOnly = true)
    public boolean kiemTraConTrong(Long maPhong, LocalDateTime ngayGioNhan, LocalDateTime ngayGioTra) {
        Phong phong = timPhong(maPhong);
        validateKhoangThoiGian(ngayGioNhan, ngayGioTra);
        return !datPhongRepository.existsTrungLich(phong.getMaPhong(), ngayGioNhan, ngayGioTra, TRANG_THAI_KHONG_CHAN);
    }

    /**
     * QL - Khach hang dat phong online.
     * Giu Phong.trangThai = TRONG (dat cho tuong lai, chua nhan phong that) - se chuyen sang
     * DANG_O khi Check-in thuc te (Ngay 7), khong phai luc dat.
     * (Task Breakdown - Ngay 6, dong 23)
     */
    @Transactional
    public DatPhongResponse datPhongOnline(String tenDangNhap, DatPhongOnlineRequest req) {
        Phong phong = phongRepository.findForUpdateByMaPhong(req.getMaPhong())
                .orElseThrow(() -> new ApiException("Không tìm thấy phòng.", "MSG02"));
        KhachHang khachHang = khachHangRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so khach hang.", "MSG02"));

        validateKhoangThoiGian(req.getNgayGioNhanDuKien(), req.getNgayGioTraDuKien());
        if (req.getNgayGioNhanDuKien().isBefore(LocalDateTime.now().withSecond(0).withNano(0))) {
            throw new ApiException("Giờ nhận phòng đã qua. Vui lòng chọn lại.", "MSG02");
        }
        chanNeuTrungLich(phong.getMaPhong(), req.getNgayGioNhanDuKien(), req.getNgayGioTraDuKien());

        DatPhong dat = DatPhong.builder()
                .phong(phong)
                .khachHang(khachHang)
                .hinhThucThue(req.getHinhThucThue())
                .ngayGioNhanDuKien(req.getNgayGioNhanDuKien())
                .ngayGioTraDuKien(req.getNgayGioTraDuKien())
                .trangThai(TrangThaiDatPhong.CHO_XAC_NHAN)
                .ghiChu(req.getGhiChu())
                .ngayTao(LocalDateTime.now())
                .build();
        datPhongRepository.save(dat);

        // Cap nhat trang thai phong sang DA_DAT neu dang TRONG (Ngay 6 - QLKS_SRS)
        if (phong.getTrangThai() == TrangThaiPhong.TRONG) {
            phong.setTrangThai(TrangThaiPhong.DA_DAT);
            phongRepository.save(phong);
        }

        return toResponse(dat);
    }

    /**
     * QL - Le tan dat phong tai quay cho khach vang lai (khong can tai khoan).
     * Chỉ chuyển sang DANG_O khi khách nhận phòng ngay.
     * (Task Breakdown - Ngay 6, dong 21)
     */
    @Transactional
    public DatPhongResponse datPhongTaiQuay(DatPhongTaiQuayRequest req) {
        Phong phong = phongRepository.findForUpdateByMaPhong(req.getMaPhong())
                .orElseThrow(() -> new ApiException("Không tìm thấy phòng.", "MSG02"));
        boolean nhanNgay = Boolean.TRUE.equals(req.getCheckInNgay());
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nhan = nhanNgay ? now : req.getNgayGioNhanDuKien();
        validateKhoangThoiGian(nhan, req.getNgayGioTraDuKien());
        if (nhan.isBefore(now.withSecond(0).withNano(0))) {
            throw new ApiException("Giờ nhận phòng đã qua.", "MSG02");
        }
        if (nhanNgay && phong.getTrangThai() != TrangThaiPhong.TRONG) {
            throw new ApiException("Phòng chưa sẵn sàng để nhận ngay.", "MSG02");
        }
        chanNeuTrungLich(phong.getMaPhong(), nhan, req.getNgayGioTraDuKien());
        DatPhong dat = DatPhong.builder()
                .phong(phong)
                .hoTenKhach(req.getHoTenKhach())
                .soDienThoaiKhach(req.getSoDienThoaiKhach())
                .hinhThucThue(req.getHinhThucThue())
                .ngayGioNhanDuKien(nhan)
                .ngayGioTraDuKien(req.getNgayGioTraDuKien())
                .trangThai(nhanNgay ? TrangThaiDatPhong.DA_CHECKIN : TrangThaiDatPhong.DA_XAC_NHAN)
                .ngayGioCheckInThucTe(nhanNgay ? now : null)
                .ghiChu(req.getGhiChu())
                .ngayTao(LocalDateTime.now())
                .build();
        datPhongRepository.save(dat);

        if (phong.getTrangThai() == TrangThaiPhong.TRONG) {
            phong.setTrangThai(nhanNgay ? TrangThaiPhong.DANG_O : TrangThaiPhong.DA_DAT);
            phongRepository.save(phong);
        }

        return toResponse(dat);
    }

    /** QL - Khach hang xem danh sach don dat phong cua chinh minh. (Ngay 6, dong 24) */
    @Transactional(readOnly = true)
    public List<DatPhongResponse> danhSachCuaKhachHang(String tenDangNhap) {
        KhachHang khachHang = khachHangRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so khach hang.", "MSG02"));
        return datPhongRepository.findByKhachHang_MaKHOrderByNgayGioNhanDuKienDesc(khachHang.getMaKH())
                .stream().map(this::toResponse).toList();
    }

    /** Le tan xem toan bo don dat phong (moi nhat truoc) de tiep nhan/xu ly. */
    @Transactional(readOnly = true)
    public List<DatPhongResponse> danhSachTatCa() {
        return datPhongRepository.findAllByOrderByNgayTaoDesc().stream().map(this::toResponse).toList();
    }

    /**
     * QL - Khach hang huy don cua chinh minh. Chi huy duoc khi don CHUA nhan phong
     * (CHO_XAC_NHAN hoac DA_XAC_NHAN); khong huy duoc don da Check-in/Check-out.
     * (Task Breakdown - Ngay 6, dong 24)
     */
    @Transactional
    public void huyDonCuaKhachHang(String tenDangNhap, Long maDatPhong) {
        KhachHang khachHang = khachHangRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so khach hang.", "MSG02"));

        DatPhong dat = datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));

        if (dat.getKhachHang() == null || !dat.getKhachHang().getMaKH().equals(khachHang.getMaKH())) {
            throw new ApiException("Ban khong co quyen huy don nay.", "MSG02");
        }
        if (!TRANG_THAI_DUOC_HUY.contains(dat.getTrangThai())) {
            throw new ApiException("Don da nhan phong hoac da hoan tat, khong the huy.", "MSG02");
        }

        dat.setTrangThai(TrangThaiDatPhong.DA_HUY);
        datPhongRepository.save(dat);

        capNhatSauHuy(dat.getPhong());
    }

    /**
     * QL - Le tan/Admin xac nhan 1 don dat online dang "Cho xac nhan".
     * Day la buoc con thieu giua "Khach dat" va "Check-in" theo Hinh 2.4 - QLKS_SRS.docx.
     */
    @Transactional
    public DatPhongResponse xacNhanDon(Long maDatPhong) {
        DatPhong dat = datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));

        if (dat.getTrangThai() != TrangThaiDatPhong.CHO_XAC_NHAN) {
            throw new ApiException("Chi xac nhan duoc don dang o trang thai Cho xac nhan.", "MSG02");
        }

        dat.setTrangThai(TrangThaiDatPhong.DA_XAC_NHAN);
        datPhongRepository.save(dat);

        // Dam bao phong chuyen sang DA_DAT khi don duoc xac nhan
        Phong phong = dat.getPhong();
        if (phong.getTrangThai() == TrangThaiPhong.TRONG) {
            phong.setTrangThai(TrangThaiPhong.DA_DAT);
            phongRepository.save(phong);
        }

        return toResponse(dat);
    }

    /**
     * QL - Le tan/Admin tu choi/huy 1 don (dat online HOAC dat tai quay) khi don CHUA nhan phong.
     * Dung khi vd het phong thuc te, khach bao huy qua dien thoai, v.v.
     */
    @Transactional
    public void huyDonBoiLeTan(Long maDatPhong) {
        DatPhong dat = datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));

        if (!TRANG_THAI_DUOC_HUY.contains(dat.getTrangThai())) {
            throw new ApiException("Don da nhan phong hoac da hoan tat, khong the huy.", "MSG02");
        }

        dat.setTrangThai(TrangThaiDatPhong.DA_HUY);
        datPhongRepository.save(dat);

        capNhatSauHuy(dat.getPhong());
    }

    /**
     * Nghiep vu nang cao: Doi phong (Room Move / Upgrade) cho khach dang o hoac sap nhan phong.
     */
    @Transactional
    public DatPhongResponse doiPhong(Long maDatPhong, DoiPhongRequest req) {
        DatPhong dat = datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));

        if (dat.getTrangThai() == TrangThaiDatPhong.DA_CHECKOUT || dat.getTrangThai() == TrangThaiDatPhong.DA_HUY) {
            throw new ApiException("Khong the doi phong cho don da hoan tat hoac da huy.", "MSG02");
        }

        Phong phongCu = dat.getPhong();
        Phong phongMoi = timPhong(req.getMaPhongMoi());

        if (phongCu.getMaPhong().equals(phongMoi.getMaPhong())) {
            throw new ApiException("Vui long chon phong khac voi phong hien tai.", "MSG02");
        }
        if (phongMoi.getTrangThai() != TrangThaiPhong.TRONG) {
            throw new ApiException("Phong " + phongMoi.getSoPhong() + " hien khong san sang (trang thai: " + phongMoi.getTrangThai() + ").", "MSG02");
        }

        LocalDateTime mocBatDau = dat.getTrangThai() == TrangThaiDatPhong.DA_CHECKIN
                ? LocalDateTime.now()
                : dat.getNgayGioNhanDuKien();
        if (mocBatDau.isBefore(dat.getNgayGioTraDuKien())) {
            boolean trung = datPhongRepository.existsTrungLichTruDonHienTai(
                    phongMoi.getMaPhong(), maDatPhong, mocBatDau, dat.getNgayGioTraDuKien(), TRANG_THAI_KHONG_CHAN);
            if (trung) {
                throw new ApiException("Phong " + phongMoi.getSoPhong() + " da co lich dat trung khoang thoi gian luu tru.", "MSG02");
            }
        }

        if (dat.getTrangThai() == TrangThaiDatPhong.DA_CHECKIN) {
            phongCu.setTrangThai(TrangThaiPhong.DANG_DON);
            phongMoi.setTrangThai(TrangThaiPhong.DANG_O);
        } else {
            phongCu.setTrangThai(TrangThaiPhong.TRONG);
            phongMoi.setTrangThai(TrangThaiPhong.DA_DAT);
        }
        phongRepository.save(phongCu);
        phongRepository.save(phongMoi);

        dat.setPhong(phongMoi);
        String ghiChuDoi = "[Doi tu P." + phongCu.getSoPhong() + " -> P." + phongMoi.getSoPhong()
                + (req.getLyDo() != null && !req.getLyDo().isBlank() ? ": " + req.getLyDo().trim() : "") + "]";
        dat.setGhiChu(dat.getGhiChu() == null || dat.getGhiChu().isBlank()
                ? ghiChuDoi
                : dat.getGhiChu() + " | " + ghiChuDoi);
        datPhongRepository.save(dat);

        return toResponse(dat);
    }

    /**
     * Nghiep vu nang cao: Gia han luu tru / cap nhat ngay gio tra phong du kien.
     */
    @Transactional
    public DatPhongResponse giaHanLuuTru(Long maDatPhong, GiaHanLuuTruRequest req) {
        DatPhong dat = datPhongRepository.findById(maDatPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay don dat phong.", "MSG02"));

        if (dat.getTrangThai() == TrangThaiDatPhong.DA_CHECKOUT || dat.getTrangThai() == TrangThaiDatPhong.DA_HUY) {
            throw new ApiException("Khong the gia han cho don da hoan tat hoac da huy.", "MSG02");
        }

        LocalDateTime traMoi = req.getNgayGioTraMoi();
        if (traMoi == null || !traMoi.isAfter(dat.getNgayGioNhanDuKien())) {
            throw new ApiException("Ngay gio tra moi phai sau ngay gio nhan phong.", "MSG02");
        }

        boolean trung = datPhongRepository.existsTrungLichTruDonHienTai(
                dat.getPhong().getMaPhong(),
                maDatPhong,
                dat.getNgayGioNhanDuKien(),
                traMoi,
                TRANG_THAI_KHONG_CHAN);
        if (trung) {
            throw new ApiException("Phong da co khach khac dat trong khoang thoi gian gia han nay.", "MSG02");
        }

        dat.setNgayGioTraDuKien(traMoi);
        if (req.getGhiChuThem() != null && !req.getGhiChuThem().isBlank()) {
            String note = "[Gia han: " + req.getGhiChuThem().trim() + "]";
            dat.setGhiChu(dat.getGhiChu() == null || dat.getGhiChu().isBlank() ? note : dat.getGhiChu() + " | " + note);
        }
        datPhongRepository.save(dat);
        return toResponse(dat);
    }

    // ---------------------------------------------------------------------

    private void capNhatSauHuy(Phong phong) {
        if (phong.getTrangThai() == TrangThaiPhong.DA_DAT &&
                !datPhongRepository.existsByPhong_MaPhongAndTrangThaiIn(phong.getMaPhong(), TRANG_THAI_DUOC_HUY)) {
            phong.setTrangThai(TrangThaiPhong.TRONG);
            phongRepository.save(phong);
        }
    }

    private void validateKhoangThoiGian(LocalDateTime ngayGioNhan, LocalDateTime ngayGioTra) {
        if (ngayGioNhan == null || ngayGioTra == null) {
            throw new ApiException("Vui long nhap day du ngay gio nhan va ngay gio tra.", "MSG02");
        }
        if (!ngayGioTra.isAfter(ngayGioNhan)) {
            throw new ApiException("Ngay gio tra phai sau ngay gio nhan.", "MSG02");
        }
    }

    private void chanNeuTrungLich(Long maPhong, LocalDateTime ngayGioNhan, LocalDateTime ngayGioTra) {
        boolean trungLich = datPhongRepository.existsTrungLich(maPhong, ngayGioNhan, ngayGioTra, TRANG_THAI_KHONG_CHAN);
        if (trungLich) {
            throw new ApiException("Phong da co nguoi dat trong khoang thoi gian nay.", "MSG02");
        }
    }

    private Phong timPhong(Long maPhong) {
        return phongRepository.findById(maPhong)
                .orElseThrow(() -> new ApiException("Khong tim thay phong.", "MSG02"));
    }

    private BigDecimal tinhTamTinh(DatPhong dat) {
        LoaiPhong lp = dat.getPhong().getLoaiPhong();
        Duration khoang = Duration.between(dat.getNgayGioNhanDuKien(), dat.getNgayGioTraDuKien());
        if (dat.getHinhThucThue() == com.example.qlksbackend.entity.HinhThucThue.THEO_GIO) {
            long soGio = Math.max(1, (long) Math.ceil(khoang.toMinutes() / 60.0));
            return lp.getGiaTheoGio().multiply(BigDecimal.valueOf(soGio));
        }
        long soNgay = Math.max(1, (long) Math.ceil(khoang.toMinutes() / 1440.0));
        return lp.getGiaTheoNgay().multiply(BigDecimal.valueOf(soNgay));
    }

    private PhongResponse toPhongResponse(Phong p) {
        LoaiPhong lp = p.getLoaiPhong();
        LoaiPhongResponse lpRes = new LoaiPhongResponse(
                lp.getMaLoaiPhong(), lp.getTenLoaiPhong(), lp.getGiaTheoGio(),
                lp.getGiaTheoNgay(), lp.getSucChua(), lp.getMoTa());
        return new PhongResponse(p.getMaPhong(), p.getSoPhong(), p.getTang(), p.getTrangThai(), lpRes);
    }

    /** Public de HoaDonService (Ngay 7) tai su dung khi tra ve response sau Check-in/Check-out. */
    public DatPhongResponse toResponse(DatPhong dat) {
        String tenKhach = dat.getKhachHang() != null ? dat.getKhachHang().getHoTen() : dat.getHoTenKhach();
        String sdtKhach = dat.getKhachHang() != null ? dat.getKhachHang().getSoDienThoai() : dat.getSoDienThoaiKhach();

        return new DatPhongResponse(
                dat.getMaDatPhong(),
                toPhongResponse(dat.getPhong()),
                tenKhach,
                sdtKhach,
                dat.getHinhThucThue(),
                dat.getNgayGioNhanDuKien(),
                dat.getNgayGioTraDuKien(),
                dat.getTrangThai(),
                dat.getGhiChu(),
                dat.getNgayTao(),
                tinhTamTinh(dat)
        );
    }
}
