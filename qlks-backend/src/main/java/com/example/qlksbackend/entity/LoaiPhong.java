package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Bang LoaiPhong (theo ERD Hinh 2.1 - QLKS_SRS.docx).
 * Ho tro 2 hinh thuc gia: theo gio va theo ngay (Task Breakdown - Ngay 3, dong 11).
 */
@Entity
@Table(name = "loai_phong")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoaiPhong {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_loai_phong")
    private Long maLoaiPhong;

    @Column(name = "ten_loai_phong", nullable = false, length = 100)
    private String tenLoaiPhong;

    @Column(name = "gia_theo_gio", nullable = false, precision = 12, scale = 0)
    private BigDecimal giaTheoGio;

    @Column(name = "gia_theo_ngay", nullable = false, precision = 12, scale = 0)
    private BigDecimal giaTheoNgay;

    @Column(name = "suc_chua")
    private Integer sucChua;

    @Column(name = "mo_ta", length = 500)
    private String moTa;
}
