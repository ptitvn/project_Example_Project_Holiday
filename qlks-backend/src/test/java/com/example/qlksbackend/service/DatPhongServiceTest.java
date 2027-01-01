package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DatPhongOnlineRequest;
import com.example.qlksbackend.dto.DatPhongResponse;
import com.example.qlksbackend.dto.DatPhongTaiQuayRequest;
import com.example.qlksbackend.entity.DatPhong;
import com.example.qlksbackend.entity.HinhThucThue;
import com.example.qlksbackend.entity.KhachHang;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DatPhongRepository;
import com.example.qlksbackend.repository.KhachHangRepository;
import com.example.qlksbackend.repository.PhongRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Test case bo sung cho Logic kiem tra trung lich (Validate Room Availability).
 * (Task Breakdown - Ngay 5, dong 20)
 */
@ExtendWith(MockitoExtension.class)
class DatPhongServiceTest {

    @Mock private DatPhongRepository datPhongRepository;
    @Mock private PhongRepository phongRepository;
    @Mock private KhachHangRepository khachHangRepository;

    @InjectMocks
    private DatPhongService datPhongService;

    private final Phong phong = Phong.builder()
            .maPhong(1L).soPhong("101")
            .loaiPhong(LoaiPhong.builder().maLoaiPhong(1L).tenLoaiPhong("Thuong")
                    .giaTheoGio(new BigDecimal("80000")).giaTheoNgay(new BigDecimal("400000")).build())
            .trangThai(TrangThaiPhong.TRONG).build();

    private final KhachHang khachHang = KhachHang.builder()
            .maKH(10L).hoTen("Nguyen Van A").soDienThoai("0900000000").build();

    @Test
    void ngayTraTruocNgayNhan_NemLoi() {
        LocalDateTime nhan = LocalDateTime.of(2026, 7, 20, 14, 0);
        LocalDateTime tra = LocalDateTime.of(2026, 7, 20, 10, 0); // truoc gio nhan -> vo ly

        // Phong phai duoc tim thay TRUOC khi service kiem tra ngay gio (dung thu tu trong
        // DatPhongService.kiemTraConTrong: timPhong(...) chay truoc validateKhoangThoiGian(...)).
        when(phongRepository.findById(1L)).thenReturn(Optional.of(phong));

        assertThatThrownBy(() -> datPhongService.kiemTraConTrong(1L, nhan, tra))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("sau ngay gio nhan");
    }

    @Test
    void khongCoDonNaoTrungLich_PhongConTrong() {
        LocalDateTime nhan = LocalDateTime.of(2026, 7, 20, 14, 0);
        LocalDateTime tra = LocalDateTime.of(2026, 7, 21, 12, 0);

        when(phongRepository.findById(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), eq(nhan), eq(tra), any())).thenReturn(false);

        boolean conTrong = datPhongService.kiemTraConTrong(1L, nhan, tra);

        assertThat(conTrong).isTrue();
    }

    @Test
    void CoDonTrungLich_PhongKhongConTrong() {
        LocalDateTime nhan = LocalDateTime.of(2026, 7, 20, 14, 0);
        LocalDateTime tra = LocalDateTime.of(2026, 7, 21, 12, 0);

        when(phongRepository.findById(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), eq(nhan), eq(tra), any())).thenReturn(true);

        boolean conTrong = datPhongService.kiemTraConTrong(1L, nhan, tra);

        assertThat(conTrong).isFalse();
    }

    @Test
    void kiemTraTrungLich_ChiLoaiTruDonDaHuyVaDaCheckout() {
        LocalDateTime nhan = LocalDateTime.of(2026, 7, 20, 14, 0);
        LocalDateTime tra = LocalDateTime.of(2026, 7, 21, 12, 0);

        when(phongRepository.findById(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), eq(nhan), eq(tra), any())).thenReturn(false);

        datPhongService.kiemTraConTrong(1L, nhan, tra);

        // Xac nhan danh sach trang thai duoc loai tru dung 2 gia tri: DA_HUY va DA_CHECKOUT.
        org.mockito.Mockito.verify(datPhongRepository).existsTrungLich(
                eq(1L), eq(nhan), eq(tra),
                eq(List.of(TrangThaiDatPhong.DA_HUY, TrangThaiDatPhong.DA_CHECKOUT)));
    }

    @Test
    void phongKhongTonTai_NemLoi() {
        when(phongRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> datPhongService.kiemTraConTrong(
                99L, LocalDateTime.now(), LocalDateTime.now().plusHours(2)))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong tim thay phong");
    }

    /* ===================================================================
     * Ngay 6, dong 21/23/24: dat phong online / tai quay / huy don.
     * (Task Breakdown - Ngay 6, dong 22: "dat phong trung lich bi chan,
     * dat phong thanh cong cap nhat dung trang thai")
     * =================================================================== */

    private DatPhongOnlineRequest onlineRequest() {
        DatPhongOnlineRequest req = new DatPhongOnlineRequest();
        req.setMaPhong(1L);
        req.setHinhThucThue(HinhThucThue.THEO_NGAY);
        req.setNgayGioNhanDuKien(LocalDateTime.now().plusDays(1));
        req.setNgayGioTraDuKien(LocalDateTime.now().plusDays(2));
        return req;
    }

    private DatPhongTaiQuayRequest taiQuayRequest() {
        DatPhongTaiQuayRequest req = new DatPhongTaiQuayRequest();
        req.setMaPhong(1L);
        req.setHinhThucThue(HinhThucThue.THEO_NGAY);
        req.setNgayGioNhanDuKien(LocalDateTime.now());
        req.setNgayGioTraDuKien(LocalDateTime.now().plusDays(1));
        req.setHoTenKhach("Khach vang lai");
        req.setSoDienThoaiKhach("0911111111");
        return req;
    }

    @Test
    void datPhongOnline_TrungLich_NemLoi() {
        DatPhongOnlineRequest req = onlineRequest();
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(phongRepository.findForUpdateByMaPhong(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), any(), any(), any())).thenReturn(true);

        assertThatThrownBy(() -> datPhongService.datPhongOnline("kh@qlks.com", req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da co nguoi dat");

        verify(datPhongRepository, times(0)).save(any());
    }

    @Test
    void datPhongOnline_ThanhCong_TaoDonChoXacNhan_CapNhatPhongThanhDaDat() {
        DatPhongOnlineRequest req = onlineRequest();
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(phongRepository.findForUpdateByMaPhong(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), any(), any(), any())).thenReturn(false);

        DatPhongResponse res = datPhongService.datPhongOnline("kh@qlks.com", req);

        ArgumentCaptor<DatPhong> captor = ArgumentCaptor.forClass(DatPhong.class);
        verify(datPhongRepository).save(captor.capture());
        assertThat(captor.getValue().getTrangThai()).isEqualTo(TrangThaiDatPhong.CHO_XAC_NHAN);
        assertThat(captor.getValue().getKhachHang()).isEqualTo(khachHang);
        assertThat(res.getTrangThai()).isEqualTo(TrangThaiDatPhong.CHO_XAC_NHAN);

        // Dat online duoc xac nhan -> phong chuyen sang DA_DAT de khach hang khac khong dat trung.
        ArgumentCaptor<Phong> phongCaptor = ArgumentCaptor.forClass(Phong.class);
        verify(phongRepository).save(phongCaptor.capture());
        assertThat(phongCaptor.getValue().getTrangThai()).isEqualTo(TrangThaiPhong.DA_DAT);
    }

    @Test
    void datPhongTaiQuay_TrungLich_NemLoi() {
        DatPhongTaiQuayRequest req = taiQuayRequest();
        when(phongRepository.findForUpdateByMaPhong(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), any(), any(), any())).thenReturn(true);

        assertThatThrownBy(() -> datPhongService.datPhongTaiQuay(req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da co nguoi dat");

        verify(phongRepository, times(0)).save(any());
    }

    @Test
    void datPhongTaiQuay_GiuCho_ChuaNhanPhong() {
        DatPhongTaiQuayRequest req = taiQuayRequest();
        when(phongRepository.findForUpdateByMaPhong(1L)).thenReturn(Optional.of(phong));
        when(datPhongRepository.existsTrungLich(eq(1L), any(), any(), any())).thenReturn(false);

        DatPhongResponse res = datPhongService.datPhongTaiQuay(req);

        ArgumentCaptor<DatPhong> datCaptor = ArgumentCaptor.forClass(DatPhong.class);
        verify(datPhongRepository).save(datCaptor.capture());
        assertThat(datCaptor.getValue().getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_XAC_NHAN);
        assertThat(datCaptor.getValue().getHoTenKhach()).isEqualTo("Khach vang lai");

        ArgumentCaptor<Phong> phongCaptor = ArgumentCaptor.forClass(Phong.class);
        verify(phongRepository).save(phongCaptor.capture());
        assertThat(phongCaptor.getValue().getTrangThai()).isEqualTo(TrangThaiPhong.DA_DAT);

        assertThat(res.getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_XAC_NHAN);
    }

    @Test
    void huyDonCuaKhachHang_DonChuaNhanPhong_HuyThanhCong() {
        DatPhong dat = DatPhong.builder()
                .maDatPhong(5L).phong(phong).khachHang(khachHang)
                .hinhThucThue(HinhThucThue.THEO_NGAY)
                .ngayGioNhanDuKien(LocalDateTime.now().plusDays(1))
                .ngayGioTraDuKien(LocalDateTime.now().plusDays(2))
                .trangThai(TrangThaiDatPhong.CHO_XAC_NHAN)
                .build();
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(5L)).thenReturn(Optional.of(dat));

        datPhongService.huyDonCuaKhachHang("kh@qlks.com", 5L);

        assertThat(dat.getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_HUY);
    }

    @Test
    void huyDonCuaKhachHang_KhongPhaiChuDon_NemLoi() {
        KhachHang khachHangKhac = KhachHang.builder().maKH(99L).hoTen("Nguoi khac").build();
        DatPhong dat = DatPhong.builder()
                .maDatPhong(5L).phong(phong).khachHang(khachHangKhac)
                .hinhThucThue(HinhThucThue.THEO_NGAY)
                .ngayGioNhanDuKien(LocalDateTime.now().plusDays(1))
                .ngayGioTraDuKien(LocalDateTime.now().plusDays(2))
                .trangThai(TrangThaiDatPhong.CHO_XAC_NHAN)
                .build();
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(5L)).thenReturn(Optional.of(dat));

        assertThatThrownBy(() -> datPhongService.huyDonCuaKhachHang("kh@qlks.com", 5L))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("khong co quyen");

        assertThat(dat.getTrangThai()).isEqualTo(TrangThaiDatPhong.CHO_XAC_NHAN);
    }

    @Test
    void huyDonCuaKhachHang_DaCheckin_KhongTheHuy_NemLoi() {
        DatPhong dat = DatPhong.builder()
                .maDatPhong(5L).phong(phong).khachHang(khachHang)
                .hinhThucThue(HinhThucThue.THEO_NGAY)
                .ngayGioNhanDuKien(LocalDateTime.now().minusHours(2))
                .ngayGioTraDuKien(LocalDateTime.now().plusDays(1))
                .trangThai(TrangThaiDatPhong.DA_CHECKIN)
                .build();
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(5L)).thenReturn(Optional.of(dat));

        assertThatThrownBy(() -> datPhongService.huyDonCuaKhachHang("kh@qlks.com", 5L))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("khong the huy");

        assertThat(dat.getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_CHECKIN);
    }

    @Test
    void nhanNgayDungThoiDiemThucTe() {
        var req = taiQuayRequest();
        req.setCheckInNgay(true);
        when(phongRepository.findForUpdateByMaPhong(1L)).thenReturn(Optional.of(phong));
        var res = datPhongService.datPhongTaiQuay(req);
        assertThat(res.getTrangThai()).isEqualTo(TrangThaiDatPhong.DA_CHECKIN);
        assertThat(phong.getTrangThai()).isEqualTo(TrangThaiPhong.DANG_O);
        verify(datPhongRepository).existsTrungLich(eq(1L), eq(res.getNgayGioNhanDuKien()), any(), any());
    }

    @Test
    void quaMotNgayBaMuoiPhutTinhHaiNgay() {
        var req = taiQuayRequest();
        req.setNgayGioTraDuKien(req.getNgayGioNhanDuKien().plusDays(1).plusMinutes(30));
        when(phongRepository.findForUpdateByMaPhong(1L)).thenReturn(Optional.of(phong));
        assertThat(datPhongService.datPhongTaiQuay(req).getTamTinh()).isEqualByComparingTo("800000");
    }

    @Test
    void huyDonTuongLaiKhongGiaiPhongPhongDangO() {
        phong.setTrangThai(TrangThaiPhong.DANG_O);
        var dat = DatPhong.builder().phong(phong).trangThai(TrangThaiDatPhong.DA_XAC_NHAN).build();
        when(datPhongRepository.findById(5L)).thenReturn(Optional.of(dat));
        datPhongService.huyDonBoiLeTan(5L);
        assertThat(phong.getTrangThai()).isEqualTo(TrangThaiPhong.DANG_O);
    }

    @Test
    void huyMotDonVanConDonKhac() {
        phong.setTrangThai(TrangThaiPhong.DA_DAT);
        var dat = DatPhong.builder().phong(phong).trangThai(TrangThaiDatPhong.CHO_XAC_NHAN).build();
        when(datPhongRepository.findById(5L)).thenReturn(Optional.of(dat));
        when(datPhongRepository.existsByPhong_MaPhongAndTrangThaiIn(eq(1L), any())).thenReturn(true);
        datPhongService.huyDonBoiLeTan(5L);
        assertThat(phong.getTrangThai()).isEqualTo(TrangThaiPhong.DA_DAT);
    }
}
