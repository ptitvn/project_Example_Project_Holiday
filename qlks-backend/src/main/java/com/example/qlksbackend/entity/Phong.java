package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Bang Phong (theo ERD Hinh 2.1 - QLKS_SRS.docx).
 */
@Entity
@Table(name = "phong", uniqueConstraints = @UniqueConstraint(columnNames = "so_phong"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Phong {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_phong")
    private Long maPhong;

    @Column(name = "so_phong", nullable = false, length = 20)
    private String soPhong;

    @Column(name = "tang")
    private Integer tang;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_loai_phong", nullable = false)
    private LoaiPhong loaiPhong;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    @Builder.Default
    private TrangThaiPhong trangThai = TrangThaiPhong.TRONG;
}
