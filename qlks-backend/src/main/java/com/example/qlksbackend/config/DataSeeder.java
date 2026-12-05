package com.example.qlksbackend.config;

import com.example.qlksbackend.entity.DichVu;
import com.example.qlksbackend.entity.KhuyenMai;
import com.example.qlksbackend.entity.LoaiGiamGia;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.NhanVien;
import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.repository.DichVuRepository;
import com.example.qlksbackend.repository.KhuyenMaiRepository;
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
import java.time.LocalDate;

/**
 * Tu dong khoi tao du lieu mau khi Backend chay lan dau (chi tao neu chua co du lieu):
 * - Tai khoan ADMIN & LETAN mac dinh
 * - Loai phong & So do phong 3 tang
 * - Danh muc dich vu khach san
 * - Chuong trinh khuyen mai / Voucher mau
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
    private final DichVuRepository dichVuRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAccountIfMissing(Role.ADMIN, DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_PASSWORD, "ADMIN", "Quản trị viên Hệ thống", "Giám đốc điều hành");
        seedAccountIfMissing(Role.LETAN, DEFAULT_LETAN_USERNAME, DEFAULT_LETAN_PASSWORD, "LETAN", "Lễ tân Ca chính", "Chuyên viên Tiền sảnh");
        seedPhongMauNeuChua();
        seedDichVuMauNeuChua();
        seedKhuyenMaiMauNeuChua();
    }

    private void seedAccountIfMissing(Role role, String username, String rawPassword, String label, String hoTen, String chucVu) {
        boolean exists = taiKhoanRepository.findAll().stream()
                .anyMatch(tk -> tk.getVaiTro() == role);

        if (exists) {
            return;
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
                .soDienThoai(role == Role.ADMIN ? "0901234567" : "0909888777")
                .build();
        nhanVienRepository.save(nhanVien);

        log.warn("==================================================================");
        log.warn(" DA TAO TAI KHOAN {} MAC DINH (lan dau khoi dong):", label);
        log.warn("   Ten dang nhap : {}", username);
        log.warn("   Mat khau      : {}", rawPassword);
        log.warn("==================================================================");
    }

    private void seedPhongMauNeuChua() {
        if (loaiPhongRepository.count() > 0) {
            return;
        }

        LoaiPhong thuong = loaiPhongRepository.save(LoaiPhong.builder()
                .tenLoaiPhong("Superior Tiêu Chuẩn")
                .giaTheoGio(new BigDecimal("100000"))
                .giaTheoNgay(new BigDecimal("550000"))
                .sucChua(2)
                .moTa("Phòng tiêu chuẩn hiện đại 28m², 1 giường đôi Queen, cửa sổ thoáng mát, Wifi tốc độ cao và Smart TV.")
                .build());

        LoaiPhong vip = loaiPhongRepository.save(LoaiPhong.builder()
                .tenLoaiPhong("Deluxe Ban Công")
                .giaTheoGio(new BigDecimal("160000"))
                .giaTheoNgay(new BigDecimal("850000"))
                .sucChua(3)
                .moTa("Phòng rộng 38m² có ban công hướng phố, bồn tắm nằm thư giãn, máy pha cà phê và bàn làm việc.")
                .build());

        LoaiPhong suite = loaiPhongRepository.save(LoaiPhong.builder()
                .tenLoaiPhong("Royal Family Suite")
                .giaTheoGio(new BigDecimal("250000"))
                .giaTheoNgay(new BigDecimal("1450000"))
                .sucChua(5)
                .moTa("Căn hộ cao cấp 65m² cho gia đình gồm 2 phòng ngủ, phòng khách riêng biệt và miễn phí trà chiều.")
                .build());

        phongRepository.save(Phong.builder().soPhong("101").tang(1).loaiPhong(thuong).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("102").tang(1).loaiPhong(thuong).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("103").tang(1).loaiPhong(thuong).trangThai(TrangThaiPhong.DANG_DON).build());
        phongRepository.save(Phong.builder().soPhong("201").tang(2).loaiPhong(vip).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("202").tang(2).loaiPhong(vip).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("203").tang(2).loaiPhong(vip).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("301").tang(3).loaiPhong(suite).trangThai(TrangThaiPhong.TRONG).build());
        phongRepository.save(Phong.builder().soPhong("302").tang(3).loaiPhong(suite).trangThai(TrangThaiPhong.TRONG).build());

        log.info("Da khoi tao mau 3 Hang phong + 8 Phong tren 3 tang.");
    }

    private void seedDichVuMauNeuChua() {
        if (dichVuRepository.count() > 0) {
            return;
        }
        dichVuRepository.save(DichVu.builder()
                .tenDichVu("Buffet sáng Quốc tế")
                .donGia(new BigDecimal("150000"))
                .moTa("Phục vụ từ 06:00 - 10:00 tại nhà hàng tầng 1 với hơn 40 món Á - Âu.")
                .build());
        dichVuRepository.save(DichVu.builder()
                .tenDichVu("Giặt ủi lấy nhanh (1 kg)")
                .donGia(new BigDecimal("60000"))
                .moTa("Giặt hấp, sấy thơm và ủi phẳng giao tận phòng trong 4 giờ.")
                .build());
        dichVuRepository.save(DichVu.builder()
                .tenDichVu("Combo Nước & Snack Mini-bar")
                .donGia(new BigDecimal("85000"))
                .moTa("Bao gồm 2 nước khoáng, 2 nước ngọt có gas và 1 gói hạt dinh dưỡng.")
                .build());
        dichVuRepository.save(DichVu.builder()
                .tenDichVu("Spa & Massage thư giãn 60 phút")
                .donGia(new BigDecimal("350000"))
                .moTa("Liệu trình tinh dầu thảo mộc giúp phục hồi năng lượng tại khu Spa.")
                .build());
        dichVuRepository.save(DichVu.builder()
                .tenDichVu("Xe đưa đón Sân bay (1 chiều)")
                .donGia(new BigDecimal("300000"))
                .moTa("Xe 4-7 chỗ đời mới đón hoặc tiễn khách đúng giờ theo lịch bay.")
                .build());
        log.info("Da khoi tao 5 Dich vu khach san mau.");
    }

    private void seedKhuyenMaiMauNeuChua() {
        if (khuyenMaiRepository.count() > 0) {
            return;
        }
        LocalDate homNay = LocalDate.now();
        khuyenMaiRepository.save(KhuyenMai.builder()
                .maCode("WELCOME10")
                .tenChuongTrinh("Ưu đãi Chào mừng Khách mới 10%")
                .loaiGiam(LoaiGiamGia.PHAN_TRAM)
                .giaTri(new BigDecimal("10"))
                .giamToiDa(new BigDecimal("200000"))
                .donToiThieu(new BigDecimal("300000"))
                .ngayBatDau(homNay.minusMonths(1))
                .ngayKetThuc(homNay.plusYears(1))
                .kichHoat(true)
                .moTa("Giảm 10% tối đa 200.000đ cho mọi hoá đơn từ 300.000đ.")
                .build());

        khuyenMaiRepository.save(KhuyenMai.builder()
                .maCode("ROYALVIP15")
                .tenChuongTrinh("Tri ân Thành viên Thân thiết 15%")
                .loaiGiam(LoaiGiamGia.PHAN_TRAM)
                .giaTri(new BigDecimal("15"))
                .giamToiDa(new BigDecimal("500000"))
                .donToiThieu(new BigDecimal("800000"))
                .ngayBatDau(homNay.minusMonths(1))
                .ngayKetThuc(homNay.plusYears(1))
                .kichHoat(true)
                .moTa("Giảm 15% tối đa 500.000đ cho kỳ nghỉ từ 800.000đ trở lên.")
                .build());

        khuyenMaiRepository.save(KhuyenMai.builder()
                .maCode("GIAM100K")
                .tenChuongTrinh("Giảm trực tiếp 100.000đ cuối tuần")
                .loaiGiam(LoaiGiamGia.SO_TIEN)
                .giaTri(new BigDecimal("100000"))
                .donToiThieu(new BigDecimal("500000"))
                .ngayBatDau(homNay.minusMonths(1))
                .ngayKetThuc(homNay.plusYears(1))
                .kichHoat(true)
                .moTa("Giảm ngay 100.000đ cho hoá đơn thanh toán từ 500.000đ.")
                .build());
        log.info("Da khoi tao 3 Ma khuyen mai mau.");
    }
}
