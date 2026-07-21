package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Dich vu ma khach da su dung trong thoi gian luu tru cua 1 don Dat phong.
 * Le tan ghi nhan khi khach dang o (DA_CHECKIN); dung de tinh vao Hoa don luc Check-out.
 * (Task Breakdown - Ngay 7: can thiet de "cong don dich vu da dung" vao hoa don)
 */
@Entity
@Table(name = "dat_phong_dich_vu")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DatPhongDichVu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_dpdv")
    private Long maDPDV;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ma_dat_phong", nullable = false)
    private DatPhong datPhong;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ma_dich_vu", nullable = false)
    private DichVu dichVu;

    @Column(name = "so_luong", nullable = false)
    @Builder.Default
    private Integer soLuong = 1;

    /** Chup lai don gia dich vu tai thoi diem su dung, tranh bi anh huong neu Admin doi gia sau nay. */
    @Column(name = "don_gia_luc_dung", nullable = false, precision = 12, scale = 0)
    private BigDecimal donGiaLucDung;
}
