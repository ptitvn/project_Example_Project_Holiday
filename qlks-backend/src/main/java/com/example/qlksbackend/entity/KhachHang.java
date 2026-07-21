package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Bang KhachHang - lien ket 1-1 voi TaiKhoan (theo ERD Hinh 2.1).
 * Duoc tao khi khach hang tu dang ky tren Front-end (QL01).
 */
@Entity
@Table(name = "khach_hang")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KhachHang {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_kh")
    private Long maKH;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_tk", nullable = false, unique = true)
    private TaiKhoan taiKhoan;

    @Column(name = "ho_ten", nullable = false, length = 150)
    private String hoTen;

    @Column(name = "so_dien_thoai", nullable = false, length = 20, unique = true)
    private String soDienThoai;

    @Column(name = "email", nullable = false, length = 150, unique = true)
    private String email;

    @Column(name = "cmnd_cccd", length = 20)
    private String cmndCccd;
}
