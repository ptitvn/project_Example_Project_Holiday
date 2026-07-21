package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Ghi chu ban giao ca truc cua Le tan/Admin (vd: yeu cau dac biet cho khach,
 * luu y ban giao giua cac ca). Hien thi o Bang dieu khien Le tan - "Luu y nghiep vu".
 */
@Entity
@Table(name = "ghi_chu_ca_truc")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GhiChuCaTruc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_ghi_chu")
    private Long maGhiChu;

    @Column(name = "noi_dung", nullable = false, length = 1000)
    private String noiDung;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ma_nv", nullable = false)
    private NhanVien nguoiTao;

    @Column(name = "ngay_tao", nullable = false)
    @Builder.Default
    private LocalDateTime ngayTao = LocalDateTime.now();
}
