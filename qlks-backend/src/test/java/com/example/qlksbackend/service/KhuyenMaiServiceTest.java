package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.ApDungKhuyenMaiResponse;
import com.example.qlksbackend.entity.KhuyenMai;
import com.example.qlksbackend.entity.LoaiGiamGia;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.KhuyenMaiRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KhuyenMaiServiceTest {

    @Mock
    private KhuyenMaiRepository khuyenMaiRepository;

    @InjectMocks
    private KhuyenMaiService khuyenMaiService;

    @Test
    void apDungPhanTram_VuotTranToiDa_GioiHanDungGiamToiDa() {
        KhuyenMai km = KhuyenMai.builder()
                .maKM(1L)
                .maCode("ROYALVIP15")
                .tenChuongTrinh("Tri an 15%")
                .loaiGiam(LoaiGiamGia.PHAN_TRAM)
                .giaTri(new BigDecimal("15"))
                .giamToiDa(new BigDecimal("200000"))
                .donToiThieu(new BigDecimal("500000"))
                .ngayBatDau(LocalDate.now().minusDays(5))
                .ngayKetThuc(LocalDate.now().plusDays(10))
                .kichHoat(true)
                .build();

        when(khuyenMaiRepository.findByMaCodeIgnoreCase("ROYALVIP15")).thenReturn(Optional.of(km));

        ApDungKhuyenMaiResponse res = khuyenMaiService.kiemTraVaTinhGiam("royalvip15", new BigDecimal("2000000"));

        // 15% cua 2,000,000 la 300,000 -> bi gioi han boi giamToiDa = 200,000
        assertThat(res.getSoTienGiam()).isEqualByComparingTo(new BigDecimal("200000"));
        assertThat(res.getTongSauGiam()).isEqualByComparingTo(new BigDecimal("1800000"));
    }

    @Test
    void apDungKhuyenMai_ChuaDatDonToiThieu_NemLoi() {
        KhuyenMai km = KhuyenMai.builder()
                .maKM(2L)
                .maCode("GIAM100K")
                .tenChuongTrinh("Giam 100k")
                .loaiGiam(LoaiGiamGia.SO_TIEN)
                .giaTri(new BigDecimal("100000"))
                .donToiThieu(new BigDecimal("500000"))
                .ngayBatDau(LocalDate.now().minusDays(1))
                .ngayKetThuc(LocalDate.now().plusDays(10))
                .kichHoat(true)
                .build();

        when(khuyenMaiRepository.findByMaCodeIgnoreCase("GIAM100K")).thenReturn(Optional.of(km));

        assertThatThrownBy(() -> khuyenMaiService.kiemTraVaTinhGiam("GIAM100K", new BigDecimal("300000")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("toi thieu");
    }
}
