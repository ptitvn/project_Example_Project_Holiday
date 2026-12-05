package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Danh gia / phan hoi cua Khach hang sau khi da tra phong (Task Breakdown - Ngay 7).
 * Moi DatPhong chi danh gia duoc 1 lan (quan he 1-1).
 */
@Entity
@Table(name = "danh_gia")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DanhGia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_dg")
    private Long maDG;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ma_dat_phong", nullable = false, unique = true)
    private DatPhong datPhong;

    /** So sao 1-5. */
    @Column(name = "so_sao", nullable = false)
    private Integer soSao;

    @Column(name = "nhan_xet", length = 1000)
    private String nhanXet;

    @Column(name = "ngay_danh_gia", nullable = false)
    @Builder.Default
    private LocalDateTime ngayDanhGia = LocalDateTime.now();

    /** Phan hoi chinh thuc tu ban quan ly khach san. */
    @Column(name = "phan_hoi", length = 1000)
    private String phanHoi;

    @Column(name = "ngay_phan_hoi")
    private LocalDateTime ngayPhanHoi;
}
