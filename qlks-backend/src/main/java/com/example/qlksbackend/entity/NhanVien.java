package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Bang NhanVien - lien ket 1-1 voi TaiKhoan (theo ERD Hinh 2.1 - QLKS_SRS.docx).
 * Dung cho ca 2 vai tro LETAN va ADMIN (phan biet qua TaiKhoan.vaiTro).
 * Duoc Admin tao truc tiep tu Back-end (Task Breakdown - Ngay 2, dong 4),
 * KHONG co workflow tu dang ky nhu KhachHang.
 */
@Entity
@Table(name = "nhan_vien")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NhanVien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_nv")
    private Long maNV;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_tk", nullable = false, unique = true)
    private TaiKhoan taiKhoan;

    @Column(name = "ho_ten", nullable = false, length = 150)
    private String hoTen;

    @Column(name = "so_dien_thoai", length = 20)
    private String soDienThoai;

    /** Vi du: "Le tan", "Quan ly ca", "Quan tri he thong"... chi de hien thi, khong dung de phan quyen. */
    @Column(name = "chuc_vu", length = 100)
    private String chucVu;
}
