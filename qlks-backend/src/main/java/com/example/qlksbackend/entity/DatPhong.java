package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Bang DatPhong (theo ERD Hinh 2.1 - QLKS_SRS.docx).
 * - Dat online: khachHang duoc gan (tai khoan da dang nhap), hoTenKhach/soDienThoaiKhach de trong.
 * - Dat tai quay: neu khach vang lai chua co tai khoan, Le tan nhap truc tiep hoTenKhach/soDienThoaiKhach,
 *   khachHang de trong (null).
 * (Task Breakdown - Ngay 5 dong 20 -> mo rong tiep o Ngay 6 dong 21/23/24)
 */
@Entity
@Table(name = "dat_phong")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DatPhong {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_dat_phong")
    private Long maDatPhong;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ma_phong", nullable = false)
    private Phong phong;

    /** Chi co gia tri voi don dat ONLINE (khach da dang nhap). Null neu la khach vang lai dat tai quay. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_kh")
    private KhachHang khachHang;

    /** Dung cho khach vang lai dat tai quay, khong co tai khoan. */
    @Column(name = "ho_ten_khach", length = 150)
    private String hoTenKhach;

    @Column(name = "so_dien_thoai_khach", length = 20)
    private String soDienThoaiKhach;

    @Enumerated(EnumType.STRING)
    @Column(name = "hinh_thuc_thue", nullable = false, length = 20)
    private HinhThucThue hinhThucThue;

    @Column(name = "ngay_gio_nhan_du_kien", nullable = false)
    private LocalDateTime ngayGioNhanDuKien;

    @Column(name = "ngay_gio_tra_du_kien", nullable = false)
    private LocalDateTime ngayGioTraDuKien;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    @Builder.Default
    private TrangThaiDatPhong trangThai = TrangThaiDatPhong.CHO_XAC_NHAN;

    @Column(name = "ghi_chu", length = 500)
    private String ghiChu;

    @Column(name = "ngay_tao", nullable = false)
    @Builder.Default
    private LocalDateTime ngayTao = LocalDateTime.now();

    /** Thoi diem Check-in / Check-out THUC TE (khac voi ngay gio du kien luc dat) - Ngay 7. */
    @Column(name = "ngay_gio_checkin_thuc_te")
    private LocalDateTime ngayGioCheckInThucTe;

    @Column(name = "ngay_gio_checkout_thuc_te")
    private LocalDateTime ngayGioCheckOutThucTe;
}
