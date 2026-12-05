package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Chuong trinh khuyen mai / Ma giam gia ap dung khi Quyet toan hoa don.
 */
@Entity
@Table(name = "khuyen_mai")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KhuyenMai {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_km")
    private Long maKM;

    @Column(name = "ma_code", nullable = false, unique = true, length = 40)
    private String maCode;

    @Column(name = "ten_chuong_trinh", nullable = false, length = 150)
    private String tenChuongTrinh;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_giam", nullable = false, length = 20)
    private LoaiGiamGia loaiGiam;

    /** Neu PHAN_TRAM thi la % (vd 15), neu SO_TIEN thi la VND (vd 100000). */
    @Column(name = "gia_tri", nullable = false, precision = 12, scale = 0)
    private BigDecimal giaTri;

    /** Muc giam toi da khi tinh theo PHAN_TRAM (null = khong gioi han). */
    @Column(name = "giam_toi_da", precision = 12, scale = 0)
    private BigDecimal giamToiDa;

    /** Gia tri hoa don toi thieu de duoc ap ma. */
    @Column(name = "don_toi_thieu", nullable = false, precision = 12, scale = 0)
    @Builder.Default
    private BigDecimal donToiThieu = BigDecimal.ZERO;

    @Column(name = "ngay_bat_dau", nullable = false)
    private LocalDate ngayBatDau;

    @Column(name = "ngay_ket_thuc", nullable = false)
    private LocalDate ngayKetThuc;

    @Column(name = "kich_hoat", nullable = false)
    @Builder.Default
    private Boolean kichHoat = true;

    @Column(name = "mo_ta", length = 300)
    private String moTa;
}
