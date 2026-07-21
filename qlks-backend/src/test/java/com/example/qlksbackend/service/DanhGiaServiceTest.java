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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Test case cho chuc nang Danh gia / Phan hoi sau khi tra phong.
 * Dam bao: dung chu don, dung trang thai DA_CHECKOUT, chi danh gia 1 lan.
 */
@ExtendWith(MockitoExtension.class)
class DanhGiaServiceTest {

    @Mock
    private DatPhongRepository datPhongRepository;
    @Mock
    private KhachHangRepository khachHangRepository;
    @Mock
    private DanhGiaRepository danhGiaRepository;

    @InjectMocks
    private DanhGiaService danhGiaService;

    private final KhachHang khachHang = KhachHang.builder()
            .maKH(10L).hoTen("Nguyen Van A").soDienThoai("0900000000").build();

    private final DatPhong donDaCheckout = DatPhong.builder()
            .maDatPhong(1L)
            .khachHang(khachHang)
            .trangThai(TrangThaiDatPhong.DA_CHECKOUT)
            .build();

    private DanhGiaRequest request() {
        DanhGiaRequest req = new DanhGiaRequest();
        req.setSoSao(5);
        req.setNhanXet("Phong sach se, nhan vien nhiet tinh.");
        return req;
    }

    @Test
    void guiDanhGia_HopLe_LuuThanhCong() {
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(donDaCheckout));
        when(danhGiaRepository.existsByDatPhong_MaDatPhong(1L)).thenReturn(false);
        when(danhGiaRepository.save(any(DanhGia.class))).thenAnswer(inv -> {
            DanhGia dg = inv.getArgument(0);
            dg.setMaDG(100L);
            return dg;
        });

        DanhGiaResponse res = danhGiaService.guiDanhGia("kh@qlks.com", 1L, request());

        ArgumentCaptor<DanhGia> captor = ArgumentCaptor.forClass(DanhGia.class);
        verify(danhGiaRepository).save(captor.capture());
        DanhGia saved = captor.getValue();
        assertThat(saved.getDatPhong()).isEqualTo(donDaCheckout);
        assertThat(saved.getSoSao()).isEqualTo(5);
        assertThat(saved.getNhanXet()).isEqualTo("Phong sach se, nhan vien nhiet tinh.");

        assertThat(res.getMaDG()).isEqualTo(100L);
        assertThat(res.getMaDatPhong()).isEqualTo(1L);
        assertThat(res.getSoSao()).isEqualTo(5);
    }

    @Test
    void guiDanhGia_KhongTimThayKhachHang_NemLoi() {
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> danhGiaService.guiDanhGia("kh@qlks.com", 1L, request()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong tim thay ho so khach hang");

        verify(datPhongRepository, never()).findById(any());
    }

    @Test
    void guiDanhGia_KhongTimThayDon_NemLoi() {
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> danhGiaService.guiDanhGia("kh@qlks.com", 99L, request()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong tim thay don dat phong");
    }

    @Test
    void guiDanhGia_KhongPhaiChuDon_NemLoi() {
        KhachHang khachHangKhac = KhachHang.builder().maKH(99L).hoTen("Nguoi khac").build();
        DatPhong donCuaNguoiKhac = DatPhong.builder()
                .maDatPhong(1L)
                .khachHang(khachHangKhac)
                .trangThai(TrangThaiDatPhong.DA_CHECKOUT)
                .build();

        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(donCuaNguoiKhac));

        assertThatThrownBy(() -> danhGiaService.guiDanhGia("kh@qlks.com", 1L, request()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("khong co quyen danh gia");

        verify(danhGiaRepository, never()).existsByDatPhong_MaDatPhong(any());
    }

    @Test
    void guiDanhGia_DonChuaCheckout_NemLoi() {
        DatPhong donChuaCheckout = DatPhong.builder()
                .maDatPhong(1L)
                .khachHang(khachHang)
                .trangThai(TrangThaiDatPhong.DA_CHECKIN)
                .build();

        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(donChuaCheckout));

        assertThatThrownBy(() -> danhGiaService.guiDanhGia("kh@qlks.com", 1L, request()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Chi danh gia duoc sau khi da tra phong");

        verify(danhGiaRepository, never()).existsByDatPhong_MaDatPhong(any());
    }

    @Test
    void guiDanhGia_DaDanhGiaRoi_NemLoi() {
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("kh@qlks.com")).thenReturn(Optional.of(khachHang));
        when(datPhongRepository.findById(1L)).thenReturn(Optional.of(donDaCheckout));
        when(danhGiaRepository.existsByDatPhong_MaDatPhong(1L)).thenReturn(true);

        assertThatThrownBy(() -> danhGiaService.guiDanhGia("kh@qlks.com", 1L, request()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Ban da danh gia don nay roi");

        verify(danhGiaRepository, never()).save(any());
    }
}
