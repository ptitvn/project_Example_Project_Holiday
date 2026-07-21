package com.example.qlksbackend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Bang TaiKhoan - theo Hinh 2.1 (ERD) QLKS_SRS.docx.
 * Luu thong tin dang nhap dung chung cho ca 3 loai tac nhan: KhachHang, NhanVien (LeTan/Admin).
 */
@Entity
@Table(name = "tai_khoan", uniqueConstraints = {
        @UniqueConstraint(name = "uk_tai_khoan_ten_dang_nhap", columnNames = "ten_dang_nhap")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaiKhoan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_tk")
    private Long maTK;

    /** Dang nhap bang email hoac so dien thoai - luu chung o day. */
    @Column(name = "ten_dang_nhap", nullable = false, length = 100)
    private String tenDangNhap;

    /** Mat khau da ma hoa Bcrypt - KHONG BAO GIO luu plaintext. */
    @Column(name = "mat_khau", nullable = false)
    private String matKhau;

    @Enumerated(EnumType.STRING)
    @Column(name = "vai_tro", nullable = false, length = 20)
    private Role vaiTro;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    @Builder.Default
    private TrangThaiTaiKhoan trangThai = TrangThaiTaiKhoan.ACTIVE;

    @Column(name = "ngay_tao")
    @Builder.Default
    private LocalDateTime ngayTao = LocalDateTime.now();

    /**
     * Phien ban token, tang len moi khi doi mat khau de vo hieu hoa JWT cu
     * da phat hanh truoc do (force logout cac thiet bi dang dang nhap).
     */
    @Column(name = "token_version", nullable = false)
    @Builder.Default
    private int tokenVersion = 0;
}
