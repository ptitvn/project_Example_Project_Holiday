package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Bang DichVu - dich vu di kem (an uong, giat ui, dua don...).
 * (Task Breakdown - Ngay 4, dong 16).
 */
@Entity
@Table(name = "dich_vu")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DichVu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_dv")
    private Long maDV;

    @Column(name = "ten_dich_vu", nullable = false, length = 150)
    private String tenDichVu;

    @Column(name = "don_gia", nullable = false, precision = 12, scale = 0)
    private BigDecimal donGia;

    @Column(name = "mo_ta", length = 500)
    private String moTa;
}
