package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DichVuSuDungResponse;
import com.example.qlksbackend.dto.DoanhThuResponse;
import com.example.qlksbackend.dto.HoaDonResponse;
import com.example.qlksbackend.dto.ThemDichVuRequest;
import com.example.qlksbackend.entity.DatPhong;
import com.example.qlksbackend.entity.DatPhongDichVu;
import com.example.qlksbackend.entity.DichVu;
import com.example.qlksbackend.entity.HinhThucThue;
import com.example.qlksbackend.entity.HoaDon;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DatPhongDichVuRepository;
import com.example.qlksbackend.repository.DatPhongRepository;
import com.example.qlksbackend.repository.DichVuRepository;
import com.example.qlksbackend.repository.HoaDonRepository;
import com.example.qlksbackend.repository.PhongRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Test case tinh tien phong theo gio/ngay, cong don nhieu dich vu,
 * va tao hoa don dung tong tien. (Task Breakdown - Ngay 7/8)
 */
@ExtendWith(MockitoExtension.class)
class HoaDonServiceTest {

    @Mock private DatPhongRepository datPhongRepository;
    @Mock private PhongRepository phongRepository;
    @Mock private DichVuRepository dichVuRepository;
    @Mock private DatPhongDichVuRepository datPhongDichVuRepository;
    @Mock private HoaDonRepository hoaDonRepository;
    @Mock private DatPhongService datPhongService;

    @InjectMocks
    private HoaDonService hoaDonService;

    private final LoaiPhong loaiPhong = LoaiPhong.builder()
            .maLoaiPhong(1L)
            .tenLoaiPhong("Thuong")
            .giaTheoGio(new BigDecimal("100000"))
            .giaTheoNgay(new BigDecimal("500000"))
            .build();

    private final Phong phong = Phong.builder()
            .maPhong(1L)
            .soPhong("101")
            .tang(1)
            .loaiPhong(loaiPhong)
            .trangThai(TrangThaiPhong.DANG_O)
            .build();

    private DatPhong donDangLuuTru(HinhThucThue hinhThucThue, LocalDateTime checkInThucTe) {
        return DatPhong.builder()
                .maDatPhong(1L)
                .phong(phong)
                .hoTenKhach("Nguyen Van A")
                .soDienThoaiKhach("0900000000")
                .hinhThucThue(hinhThucThue)
                .ngayGioNhanDuKien(checkInThucTe)
                .ngayGioTraDuKien(checkInThucTe.plusDays(1))
                .trangThai(TrangThaiDatPhong.DA_CHECKIN)
                .ngayGioCheckInThucTe(checkInThucTe)
                .build();
    }

    @Test
    void checkOut_TheoGio_CongNhieuDichVu_TaoHoaDonDungTongTien() {
        LocalDateTime gioCheckOut = LocalDateTime.of(2026, 7, 16, 12, 0);
        LocalDateTime gioCheckIn = gioCheckOut.minusMinutes(65); // > 1 gio -> tinh 2 gio
        DatPhong dat = donDangLuuTru(HinhThucThue.THEO_GIO, gioCheckIn);

        DichVu dv1 = DichVu.builder().maDV(1L).tenDichVu("Nuoc ngot").donGia(new BigDecimal("50000")).build();
        DichVu dv2 = DichVu.builder().maDV(2L).tenDichVu("Giat ui").donGia(new BigDecimal("30000")).build();

        List<DatPhongDichVu> dsDichVu = List.of(
                DatPhongDichVu.builder().datPhong(dat).dichVu(dv1).soLuong(2).donGiaLucDung(dv1.getDonGia()).build(),
                DatPhongDichVu.builder().datPhong(dat).dichVu(dv2).soLuong(1).donGiaLucDung(dv2.getDonGia()).build()
        );

        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(dat));
        when(hoaDonRepository.existsByDatPhong_MaDatPhong(1L)).thenReturn(false);
        when(datPhongDichVuRepository.findByDatPhong_MaDatPhong(1L)).thenReturn(dsDichVu);

        HoaDonResponse res = hoaDonService.checkOut(1L, gioCheckOut);

        BigDecimal expectedTienPhong = new BigDecimal("200000"); // 2 gio x 100000
        BigDecimal expectedTienDichVu = new BigDecimal("130000"); // 2x50000 + 1x30000
        BigDecimal expectedTongTien = new BigDecimal("330000");

        assertThat(res.getTienPhong()).isEqualByComparingTo(expectedTienPhong);
        assertThat(res.getTienDichVu()).isEqualByComparingTo(expectedTienDichVu);
        assertThat(res.getTongTien()).isEqualByComparingTo(expectedTongTien);
        assertThat(res.getDanhSachDichVu()).hasSize(2)
                .extracting(DichVuSuDungResponse::getThanhTien)
                .containsExactly(new BigDecimal("100000"), new BigDecimal("30000"));

        ArgumentCaptor<HoaDon> hoaDonCaptor = ArgumentCaptor.forClass(HoaDon.class);
        verify(hoaDonRepository).save(hoaDonCaptor.capture());
        HoaDon saved = hoaDonCaptor.getValue();
        assertThat(saved.getTienPhong()).isEqualByComparingTo(expectedTienPhong);
        assertThat(saved.getTienDichVu()).isEqualByComparingTo(expectedTienDichVu);
        assertThat(saved.getTongTien()).isEqualByComparingTo(expectedTongTien);

        assertThat(dat.getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_CHECKOUT);
        assertThat(dat.getNgayGioCheckOutThucTe()).isEqualTo(gioCheckOut);

        ArgumentCaptor<Phong> phongCaptor = ArgumentCaptor.forClass(Phong.class);
        verify(phongRepository).save(phongCaptor.capture());
        assertThat(phongCaptor.getValue().getTrangThai()).isEqualTo(TrangThaiPhong.DANG_DON);
    }

    @Test
    void checkOut_TheoNgay_CongDichVu_TaoHoaDonDungTongTien() {
        LocalDateTime gioCheckOut = LocalDateTime.of(2026, 7, 18, 14, 0);
        LocalDateTime gioCheckIn = gioCheckOut.minusHours(25); // > 1 ngay -> tinh 2 ngay
        DatPhong dat = donDangLuuTru(HinhThucThue.THEO_NGAY, gioCheckIn);

        DichVu dv = DichVu.builder().maDV(3L).tenDichVu("An sang").donGia(new BigDecimal("120000")).build();
        List<DatPhongDichVu> dsDichVu = List.of(
                DatPhongDichVu.builder().datPhong(dat).dichVu(dv).soLuong(1).donGiaLucDung(dv.getDonGia()).build()
        );

        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(dat));
        when(hoaDonRepository.existsByDatPhong_MaDatPhong(1L)).thenReturn(false);
        when(datPhongDichVuRepository.findByDatPhong_MaDatPhong(1L)).thenReturn(dsDichVu);

        HoaDonResponse res = hoaDonService.checkOut(1L, gioCheckOut);

        BigDecimal expectedTienPhong = new BigDecimal("1000000"); // 2 ngay x 500000
        BigDecimal expectedTienDichVu = new BigDecimal("120000");
        BigDecimal expectedTongTien = new BigDecimal("1120000");

        assertThat(res.getTienPhong()).isEqualByComparingTo(expectedTienPhong);
        assertThat(res.getTienDichVu()).isEqualByComparingTo(expectedTienDichVu);
        assertThat(res.getTongTien()).isEqualByComparingTo(expectedTongTien);

        verify(hoaDonRepository).save(any(HoaDon.class));
        verify(phongRepository).save(any(Phong.class));
    }

    @Test
    void checkOut_DonChuaCheckin_NemLoi() {
        DatPhong dat = donDangLuuTru(HinhThucThue.THEO_GIO, LocalDateTime.now());
        dat.setTrangThai(TrangThaiDatPhong.DA_XAC_NHAN);

        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(dat));

        assertThatThrownBy(() -> hoaDonService.checkOut(1L, LocalDateTime.now()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Chi Check-out duoc don dang luu tru");

        verify(hoaDonRepository, never()).save(any());
    }

    @Test
    void checkOut_DaCoHoaDon_NemLoi() {
        DatPhong dat = donDangLuuTru(HinhThucThue.THEO_GIO, LocalDateTime.now().minusHours(2));

        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(dat));
        when(hoaDonRepository.existsByDatPhong_MaDatPhong(1L)).thenReturn(true);

        assertThatThrownBy(() -> hoaDonService.checkOut(1L, LocalDateTime.now()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da duoc lap hoa don");

        verify(hoaDonRepository, never()).save(any());
    }

    @Test
    void themDichVu_ThanhCong_LuuDonGiaLucDung() {
        DatPhong dat = donDangLuuTru(HinhThucThue.THEO_GIO, LocalDateTime.now().minusHours(1));
        DichVu dv = DichVu.builder().maDV(1L).tenDichVu("Nuoc ngot").donGia(new BigDecimal("50000")).build();

        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(dat));
        when(dichVuRepository.findById(1L)).thenReturn(Optional.of(dv));

        ThemDichVuRequest req = new ThemDichVuRequest();
        req.setMaDichVu(1L);
        req.setSoLuong(3);

        hoaDonService.themDichVu(1L, req);

        ArgumentCaptor<DatPhongDichVu> captor = ArgumentCaptor.forClass(DatPhongDichVu.class);
        verify(datPhongDichVuRepository).save(captor.capture());
        DatPhongDichVu saved = captor.getValue();
        assertThat(saved.getSoLuong()).isEqualTo(3);
        assertThat(saved.getDonGiaLucDung()).isEqualByComparingTo(new BigDecimal("50000"));
        assertThat(saved.getDatPhong()).isEqualTo(dat);
        assertThat(saved.getDichVu()).isEqualTo(dv);
    }

    @Test
    void tinhDoanhThu_TheoKhoangThoiGian_TraVeDungTong() {
        LocalDate tuNgay = LocalDate.of(2026, 7, 1);
        LocalDate denNgay = LocalDate.of(2026, 7, 31);

        DatPhong dat1 = DatPhong.builder().maDatPhong(1L).phong(phong).hoTenKhach("A").build();
        HoaDon hd1 = HoaDon.builder()
                .maHD(1L).datPhong(dat1)
                .tienPhong(new BigDecimal("500000"))
                .tienDichVu(new BigDecimal("100000"))
                .tongTien(new BigDecimal("600000"))
                .ngayLap(LocalDateTime.of(2026, 7, 10, 10, 0))
                .build();

        DatPhong dat2 = DatPhong.builder().maDatPhong(2L).phong(phong).hoTenKhach("B").build();
        HoaDon hd2 = HoaDon.builder()
                .maHD(2L).datPhong(dat2)
                .tienPhong(new BigDecimal("200000"))
                .tienDichVu(new BigDecimal("50000"))
                .tongTien(new BigDecimal("250000"))
                .ngayLap(LocalDateTime.of(2026, 7, 15, 14, 0))
                .build();

        List<HoaDon> dsHoaDon = List.of(hd2, hd1); // sap xem giam dan theo ngay lap
        when(hoaDonRepository.findByNgayLapBetweenOrderByNgayLapDesc(
                tuNgay.atStartOfDay(), denNgay.atTime(java.time.LocalTime.MAX)))
                .thenReturn(dsHoaDon);

        DoanhThuResponse res = hoaDonService.tinhDoanhThu(tuNgay, denNgay);

        assertThat(res.getTuNgay()).isEqualTo(tuNgay);
        assertThat(res.getDenNgay()).isEqualTo(denNgay);
        assertThat(res.getTongSoHoaDon()).isEqualTo(2);
        assertThat(res.getTongDoanhThu()).isEqualByComparingTo(new BigDecimal("850000"));
        assertThat(res.getTongTienPhong()).isEqualByComparingTo(new BigDecimal("700000"));
        assertThat(res.getTongTienDichVu()).isEqualByComparingTo(new BigDecimal("150000"));
        assertThat(res.getDanhSachHoaDon()).hasSize(2);

        verify(datPhongDichVuRepository, times(2)).findByDatPhong_MaDatPhong(any());
    }

    @Test
    void tinhDoanhThu_TuNgaySauDenNgay_NemLoi() {
        assertThatThrownBy(() -> hoaDonService.tinhDoanhThu(
                LocalDate.of(2026, 7, 31), LocalDate.of(2026, 7, 1)))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Tu ngay phai truoc");
    }

    @Test
    void khongGiaoPhongDangCoKhach() {
        var dat = donDangLuuTru(HinhThucThue.THEO_NGAY, LocalDateTime.now().minusMinutes(5));
        dat.setTrangThai(TrangThaiDatPhong.DA_XAC_NHAN);
        dat.setNgayGioCheckInThucTe(null);
        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(dat));
        when(datPhongRepository.existsByPhong_MaPhongAndTrangThaiIn(1L,
                List.of(TrangThaiDatPhong.DA_CHECKIN))).thenReturn(true);
        assertThatThrownBy(() -> hoaDonService.checkIn(1L)).isInstanceOf(ApiException.class);
        assertThat(dat.getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_XAC_NHAN);
        verify(datPhongRepository, never()).save(any());
    }
}
