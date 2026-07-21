package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DichVuRequest;
import com.example.qlksbackend.dto.DichVuResponse;
import com.example.qlksbackend.entity.DichVu;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DichVuRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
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
 * Test case cho QL14 - Quan ly Dich vu di kem.
 * Bao gom: CRUD, chan trung ten dich vu, xu ly khong tim thay.
 */
@ExtendWith(MockitoExtension.class)
class DichVuServiceTest {

    @Mock
    private DichVuRepository dichVuRepository;

    @InjectMocks
    private DichVuService dichVuService;

    private final DichVu nuocNgot = DichVu.builder()
            .maDV(1L)
            .tenDichVu("Nuoc ngot")
            .donGia(new BigDecimal("50000"))
            .moTa("Nuoc ngot lon 330ml")
            .build();

    private DichVuRequest request() {
        DichVuRequest req = new DichVuRequest();
        req.setTenDichVu("Giat ui");
        req.setDonGia(new BigDecimal("80000"));
        req.setMoTa("Giat ui 24h");
        return req;
    }

    @Test
    void danhSach_TraVeDuLieuDung() {
        DichVu giatUi = DichVu.builder()
                .maDV(2L)
                .tenDichVu("Giat ui")
                .donGia(new BigDecimal("80000"))
                .build();
        when(dichVuRepository.findAll()).thenReturn(List.of(nuocNgot, giatUi));

        List<DichVuResponse> res = dichVuService.danhSach();

        assertThat(res).hasSize(2);
        assertThat(res.get(0).getTenDichVu()).isEqualTo("Nuoc ngot");
        assertThat(res.get(1).getTenDichVu()).isEqualTo("Giat ui");
    }

    @Test
    void tao_TenChuaTonTai_LuuThanhCong() {
        DichVuRequest req = request();
        when(dichVuRepository.existsByTenDichVuIgnoreCase("Giat ui")).thenReturn(false);
        when(dichVuRepository.save(any(DichVu.class))).thenAnswer(inv -> {
            DichVu dv = inv.getArgument(0);
            dv.setMaDV(2L);
            return dv;
        });

        DichVuResponse res = dichVuService.tao(req);

        ArgumentCaptor<DichVu> captor = ArgumentCaptor.forClass(DichVu.class);
        verify(dichVuRepository).save(captor.capture());
        DichVu saved = captor.getValue();
        assertThat(saved.getTenDichVu()).isEqualTo("Giat ui");
        assertThat(saved.getDonGia()).isEqualByComparingTo(new BigDecimal("80000"));

        assertThat(res.getMaDV()).isEqualTo(2L);
        assertThat(res.getTenDichVu()).isEqualTo("Giat ui");
    }

    @Test
    void tao_TenDaTonTai_NemLoi() {
        DichVuRequest req = request();
        when(dichVuRepository.existsByTenDichVuIgnoreCase("Giat ui")).thenReturn(true);

        assertThatThrownBy(() -> dichVuService.tao(req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Ten dich vu nay da ton tai");

        verify(dichVuRepository, never()).save(any());
    }

    @Test
    void sua_TonTai_CapNhatDung() {
        DichVuRequest req = request();
        when(dichVuRepository.findById(1L)).thenReturn(Optional.of(nuocNgot));

        DichVuResponse res = dichVuService.sua(1L, req);

        assertThat(nuocNgot.getTenDichVu()).isEqualTo("Giat ui");
        assertThat(nuocNgot.getDonGia()).isEqualByComparingTo(new BigDecimal("80000"));
        assertThat(res.getTenDichVu()).isEqualTo("Giat ui");
    }

    @Test
    void sua_KhongTonTai_NemLoi() {
        when(dichVuRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> dichVuService.sua(99L, request()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong tim thay dich vu");
    }

    @Test
    void xoa_TonTai_XoaThanhCong() {
        when(dichVuRepository.findById(1L)).thenReturn(Optional.of(nuocNgot));

        dichVuService.xoa(1L);

        verify(dichVuRepository, times(1)).delete(nuocNgot);
    }

    @Test
    void xoa_KhongTonTai_NemLoi() {
        when(dichVuRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> dichVuService.xoa(99L))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong tim thay dich vu");

        verify(dichVuRepository, never()).delete(any());
    }
}
