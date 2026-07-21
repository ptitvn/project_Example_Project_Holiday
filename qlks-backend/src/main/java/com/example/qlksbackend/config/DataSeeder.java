package com.example.qlksbackend.config;

import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.NhanVien;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.repository.LoaiPhongRepository;
import com.example.qlksbackend.repository.NhanVienRepository;
import com.example.qlksbackend.repository.PhongRepository;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Tu dong tao 1 tai khoan ADMIN va 1 tai khoan LETAN mac dinh, kem vai Loai
 * phong/Phong mau, khi Backend khoi dong lan dau (chi tao neu CHUA co du lieu).
 *
 * Ly do can file nay: API /api/auth/register chi tao duoc tai khoan KHACHHANG.
 * Tai khoan LETAN/ADMIN phai do Admin tao (task Ngay 2), nhung can co san it
 * nhat 1 Admin va 1 Le tan de dang nhap test. Du lieu Phong mau giup test
 * nhanh cac man hinh Ngay 3-4 (Quan ly Phong/Loai phong) ma khong phai tu nhap.
 *
 * QUAN TRONG: sau khi dang nhap thanh cong bang cac tai khoan nay, nen doi
 * mat khau ngay hoac xoa/vo hieu hoa class nay truoc khi deploy that.
 */
@Component
@RequiredArgsConstructor
@Slf4j
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private static final String DEFAULT_ADMIN_USERNAME = "admin@qlks.com";
    private static final String DEFAULT_ADMIN_PASSWORD = "Admin@123";

    private static final String DEFAULT_LETAN_USERNAME = "letan@qlks.com";
    private static final String DEFAULT_LETAN_PASSWORD = "LeTan@123";

    private final TaiKhoanRepository taiKhoanRepository;
    private final NhanVienRepository nhanVienRepository;
    private final LoaiPhongRepository loaiPhongRepository;
    private final PhongRepository phongRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAccountIfMissing(Role.ADMIN, DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_PASSWORD, "ADMIN", "Quan tri vien", "Quan tri he thong");
        seedAccountIfMissing(Role.LETAN, DEFAULT_LETAN_USERNAME, DEFAULT_LETAN_PASSWORD, "LETAN", "Le tan truc", "Le tan");
        seedPhongMauNeuChua();
    }

    /**
     * QUAN TRONG: luon tao kem 1 ban ghi NhanVien lien ket voi TaiKhoan vua seed.
     * Thieu buoc nay se khien cac tinh nang doc NhanVien tu tai khoan dang nhap
     * (Ho so ca nhan, Ghi chu ban giao ca truc...) bao loi "Khong tim thay ho so nhan vien.".
     */
    private void seedAccountIfMissing(Role role, String username, String rawPassword, String label, String hoTen, String chucVu) {
        boolean exists = taiKhoanRepository.findAll().stream()
                .anyMatch(tk -> tk.getVaiTro() == role);

        if (exists) {
            return; // Da co tai khoan Role nay roi, khong tao them
        }

        TaiKhoan taiKhoan = TaiKhoan.builder()
                .tenDangNhap(username)
                .matKhau(passwordEncoder.encode(rawPassword))
                .vaiTro(role)
                .trangThai(TrangThaiTaiKhoan.ACTIVE)
                .build();
        taiKhoanRepository.save(taiKhoan);

        NhanVien nhanVien = NhanVien.builder()
                .taiKhoan(taiKhoan)
                .hoTen(hoTen)
                .chucVu(chucVu)
                .build();
        nhanVienRepository.save(nhanVien);

        log.warn("==================================================================");
        log.warn(" DA TAO TAI KHOAN {} MAC DINH (lan dau khoi dong):", label);
        log.warn("   Ten dang nhap : {}", username);
        log.warn("   Mat khau      : {}", rawPassword);
        log.warn(" -> Hay dang nhap va DOI MAT KHAU ngay, hoac xoa DataSeeder truoc khi deploy that.");
        log.warn("==================================================================");
    }

    private void seedPhongMauNeuChua() {
        if (loaiPhongRepository.count() > 0) {
            return; // Da co du lieu Phong/Loai phong, khong seed lai
        }

        LoaiPhong thuong = loaiPhongRepository.save(LoaiPhong.builder()
                .tenLoaiPhong("Phong Thuong")
                .giaTheoGio(new BigDecimal("80000"))
                .giaTheoNgay(new BigDecimal("400000"))
                .sucChua(2)
                .moTa("Phong tieu chuan, 1 giuong doi, day du tien nghi co ban.")
                .build());

        LoaiPhong vip = loaiPhongRepository.save(LoaiPhong.builder()
                .tenLoaiPhong("Phong VIP")
                .giaTheoGio(new BigDecimal("150000"))
                .giaTheoNgay(new BigDecimal("750000"))
                .sucChua(3)
                .moTa("Phong rong rai, view dep, co bon tam rieng.")
                .build());

        LoaiPhong suite = loaiPhongRepository.save(LoaiPhong.builder()
                .tenLoaiPhong("Suite Gia Dinh")
                .giaTheoGio(new BigDecimal("220000"))
                .giaTheoNgay(new BigDecimal("1200000"))
                .sucChua(5)
                .moTa("Phong lon cho gia dinh, 2 phong ngu, phong khach rieng.")
                .build());

        phongRepository.save(Phong.builder().soPhong("101").tang(1).loaiPhong(thuong).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("102").tang(1).loaiPhong(thuong).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("201").tang(2).loaiPhong(vip).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("202").tang(2).loaiPhong(vip).trangThai(TrangThaiPhong.DANG_DON).build());
        phongRepository.save(Phong.builder().soPhong("301").tang(3).loaiPhong(suite).trangThai(TrangThaiPhong.TRONG).build());

        log.warn("==================================================================");
        log.warn(" DA SEED DU LIEU MAU: 3 Loai phong + 5 Phong (101,102,201,202,301)");
        log.warn("==================================================================");
    }
}
