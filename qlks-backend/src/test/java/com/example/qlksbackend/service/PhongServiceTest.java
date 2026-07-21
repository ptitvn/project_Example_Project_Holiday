package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.PhongRequest;
import com.example.qlksbackend.dto.PhongResponse;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.LoaiPhongRepository;
import com.example.qlksbackend.repository.PhongRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Test case QL13 (Quan ly Phong): trung so phong, chan xoa phong dang co khach.
 * (Task Breakdown - Ngay 4, dong 15: "Test case: CRUD phong, rang buoc khong xoa phong co
 * khach, trung so phong.")
 */
@ExtendWith(MockitoExtension.class)
class PhongServiceTest {

    @Mock private PhongRepository phongRepository;
    @Mock private LoaiPhongRepository loaiPhongRepository;

    @InjectMocks
    private PhongService phongService;

    private LoaiPhong loaiPhong;

    @BeforeEach
    void setUp() {
        loaiPhong = LoaiPhong.builder()
                .maLoaiPhong(1L).tenLoaiPhong("Phong Thuong")
                .giaTheoGio(new BigDecimal("80000")).giaTheoNgay(new BigDecimal("400000"))
                .sucChua(2).build();
    }

    @Test
    void taoPhong_SoPhongDaTonTai_NemLoi() {
        PhongRequest req = new PhongRequest();
        req.setSoPhong("101");
        req.setMaLoaiPhong(1L);

        when(phongRepository.existsBySoPhong("101")).thenReturn(true);

        assertThatThrownBy(() -> phongService.tao(req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da ton tai");

        verify(phongRepository, never()).save(any());
    }

    @Test
    void taoPhong_HopLe_LuuVoiTrangThaiTrong() {
        PhongRequest req = new PhongRequest();
        req.setSoPhong("101");
        req.setTang(1);
        req.setMaLoaiPhong(1L);

        when(phongRepository.existsBySoPhong("101")).thenReturn(false);
        when(loaiPhongRepository.findById(1L)).thenReturn(Optional.of(loaiPhong));
        when(phongRepository.save(any(Phong.class))).thenAnswer(inv -> inv.getArgument(0));

        PhongResponse res = phongService.tao(req);

        assertThat(res.getSoPhong()).isEqualTo("101");
        assertThat(res.getTrangThai()).isEqualTo(TrangThaiPhong.TRONG);
    }

    @Test
    void taoPhong_LoaiPhongKhongTonTai_NemLoi() {
        PhongRequest req = new PhongRequest();
        req.setSoPhong("999");
        req.setMaLoaiPhong(999L);

        when(phongRepository.existsBySoPhong("999")).thenReturn(false);
        when(loaiPhongRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> phongService.tao(req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong tim thay loai phong");
    }

    @Test
    void xoaPhong_DangCoKhach_NemLoiKhongChoXoa() {
        Phong phong = Phong.builder()
                .maPhong(1L).soPhong("101").loaiPhong(loaiPhong)
                .trangThai(TrangThaiPhong.DANG_O).build();

        when(phongRepository.findById(1L)).thenReturn(Optional.of(phong));

        assertThatThrownBy(() -> phongService.xoa(1L))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("dang co khach");

        verify(phongRepository, never()).delete(any());
    }

    @Test
    void xoaPhong_DangTrong_XoaThanhCong() {
        Phong phong = Phong.builder()
                .maPhong(2L).soPhong("102").loaiPhong(loaiPhong)
                .trangThai(TrangThaiPhong.TRONG).build();

        when(phongRepository.findById(2L)).thenReturn(Optional.of(phong));

        phongService.xoa(2L);

        verify(phongRepository, times(1)).delete(phong);
    }

    @Test
    void suaPhong_DoiSangSoPhongDaCoNguoiKhacDung_NemLoi() {
        Phong phongDangSua = Phong.builder()
                .maPhong(1L).soPhong("101").loaiPhong(loaiPhong).trangThai(TrangThaiPhong.TRONG).build();
        PhongRequest req = new PhongRequest();
        req.setSoPhong("202"); // doi sang so phong khac, nhung so nay da bi phong khac dung
        req.setMaLoaiPhong(1L);

        when(phongRepository.findById(1L)).thenReturn(Optional.of(phongDangSua));
        when(phongRepository.existsBySoPhong("202")).thenReturn(true);

        assertThatThrownBy(() -> phongService.sua(1L, req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da ton tai");
    }

    @Test
    void suaPhong_GiuNguyenSoPhongCu_KhongBiCoiLaTrung() {
        Phong phongDangSua = Phong.builder()
                .maPhong(1L).soPhong("101").loaiPhong(loaiPhong).trangThai(TrangThaiPhong.TRONG).build();
        PhongRequest req = new PhongRequest();
        req.setSoPhong("101"); // giu nguyen so phong cua chinh no
        req.setTang(2);
        req.setMaLoaiPhong(1L);

        when(phongRepository.findById(1L)).thenReturn(Optional.of(phongDangSua));
        when(loaiPhongRepository.findById(1L)).thenReturn(Optional.of(loaiPhong));

        PhongResponse res = phongService.sua(1L, req);

        assertThat(res.getSoPhong()).isEqualTo("101");
        assertThat(res.getTang()).isEqualTo(2);
        // Khong duoc goi existsBySoPhong vi so phong khong doi
        verify(phongRepository, never()).existsBySoPhong(any());
    }
}
