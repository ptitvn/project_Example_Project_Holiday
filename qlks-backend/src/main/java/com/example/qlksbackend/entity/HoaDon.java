package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Hoa don duoc lap tu dong khi Le tan Check-out (Task Breakdown - Ngay 7).
 * Moi DatPhong chi co toi da 1 Hoa don (quan he 1-1).
 */
@Entity
@Table(name = "hoa_don")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HoaDon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_hd")
    private Long maHD;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ma_dat_phong", nullable = false, unique = true)
    private DatPhong datPhong;

    /** Tien phong = don gia LoaiPhong (theo gio/ngay) x thoi gian luu tru THUC TE. */
    @Column(name = "tien_phong", nullable = false, precision = 14, scale = 0)
    private BigDecimal tienPhong;

    /** Tong tien cac dich vu da dung (DatPhongDichVu), cong don luc Check-out. */
    @Column(name = "tien_dich_vu", nullable = false, precision = 14, scale = 0)
    @Builder.Default
    private BigDecimal tienDichVu = BigDecimal.ZERO;

    @Column(name = "tong_tien", nullable = false, precision = 14, scale = 0)
    private BigDecimal tongTien;

    /** Thue GTGT 10% tinh tren (tienPhong + tienDichVu), da cong vao tongTien. */
    @Column(name = "thue_vat", nullable = false, precision = 14, scale = 0)
    @Builder.Default
    private BigDecimal thueVat = BigDecimal.ZERO;

    /** Chiet khau/giam gia Le tan ap dung luc quyet toan, da tru vao tongTien. */
    @Column(name = "giam_gia", nullable = false, precision = 14, scale = 0)
    @Builder.Default
    private BigDecimal giamGia = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "hinh_thuc_thanh_toan", nullable = false, length = 20)
    @Builder.Default
    private HinhThucThanhToan hinhThucThanhToan = HinhThucThanhToan.TIEN_MAT;

    @Column(name = "ngay_lap", nullable = false)
    @Builder.Default
    private LocalDateTime ngayLap = LocalDateTime.now();
}
