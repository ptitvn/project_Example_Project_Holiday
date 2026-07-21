package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.ChangePasswordRequest;
import com.example.qlksbackend.dto.ProfileResponse;
import com.example.qlksbackend.dto.RegisterRequest;
import com.example.qlksbackend.dto.UpdateProfileRequest;
import com.example.qlksbackend.entity.KhachHang;
import com.example.qlksbackend.entity.NhanVien;
import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.KhachHangRepository;
import com.example.qlksbackend.repository.NhanVienRepository;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import com.example.qlksbackend.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Test case QL01 (Dang ky) va Doi mat khau.
 * (Task Breakdown - Ngay 3, dong 9: "Test case: dang ky trung email/SDT, sai dinh dang...")
 *
 * Day la unit test thuan (Mockito mock repository), KHONG can ket noi MySQL that,
 * nen chay duoc ngay ca khi chua co database - phu hop de chay trong CI.
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private KhachHangRepository khachHangRepository;
    @Mock private NhanVienRepository nhanVienRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setHoTen("Nguyen Van A");
        registerRequest.setEmail("a@example.com");
        registerRequest.setSoDienThoai("0912345678");
        registerRequest.setMatKhau("matkhau123");
        registerRequest.setXacNhanMatKhau("matkhau123");
    }

    @Test
    void dangKy_MatKhauXacNhanKhongKhop_NemLoi() {
        registerRequest.setXacNhanMatKhau("khac_mat_khau");

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("khong khop");

        verifyNoInteractions(taiKhoanRepository, khachHangRepository);
    }

    @Test
    void dangKy_EmailDaTonTaiTrongTaiKhoan_NemLoi() {
        when(taiKhoanRepository.existsByTenDangNhap(registerRequest.getEmail())).thenReturn(true);

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da duoc su dung");

        verify(taiKhoanRepository, never()).save(any());
    }

    @Test
    void dangKy_EmailDaTonTaiTrongKhachHang_NemLoi() {
        when(taiKhoanRepository.existsByTenDangNhap(anyString())).thenReturn(false);
        when(khachHangRepository.existsByEmail(registerRequest.getEmail())).thenReturn(true);

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da duoc su dung");

        verify(taiKhoanRepository, never()).save(any());
    }

    @Test
    void dangKy_SoDienThoaiDaTonTai_NemLoi() {
        when(taiKhoanRepository.existsByTenDangNhap(anyString())).thenReturn(false);
        when(khachHangRepository.existsByEmail(anyString())).thenReturn(false);
        when(khachHangRepository.existsBySoDienThoai(registerRequest.getSoDienThoai())).thenReturn(true);

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("So dien thoai");

        verify(taiKhoanRepository, never()).save(any());
    }

    @Test
    void dangKy_DuLieuHopLe_LuuTaiKhoanVaKhachHang() {
        when(taiKhoanRepository.existsByTenDangNhap(anyString())).thenReturn(false);
        when(khachHangRepository.existsByEmail(anyString())).thenReturn(false);
        when(khachHangRepository.existsBySoDienThoai(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("hash-gia-lap");

        authService.register(registerRequest);

        verify(taiKhoanRepository, times(1)).save(any(TaiKhoan.class));
        verify(khachHangRepository, times(1)).save(any());
    }

    @Test
    void doiMatKhau_MatKhauCuSai_NemLoi() {
        TaiKhoan tk = TaiKhoan.builder()
                .maTK(1L).tenDangNhap("a@example.com").matKhau("hash-cu")
                .trangThai(TrangThaiTaiKhoan.ACTIVE).build();
        ChangePasswordRequest req = new ChangePasswordRequest();
        req.setMatKhauCu("sai-mat-khau");
        req.setMatKhauMoi("matkhaumoi123");

        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));
        when(passwordEncoder.matches("sai-mat-khau", "hash-cu")).thenReturn(false);

        assertThatThrownBy(() -> authService.doiMatKhau("a@example.com", req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("khong dung");

        verify(taiKhoanRepository, never()).save(any());
    }

    @Test
    void doiMatKhau_MatKhauMoiTrungMatKhauCu_NemLoi() {
        TaiKhoan tk = TaiKhoan.builder()
                .maTK(1L).tenDangNhap("a@example.com").matKhau("hash-cu")
                .trangThai(TrangThaiTaiKhoan.ACTIVE).build();
        ChangePasswordRequest req = new ChangePasswordRequest();
        req.setMatKhauCu("matkhaucu123");
        req.setMatKhauMoi("matkhaucu123");

        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));
        when(passwordEncoder.matches("matkhaucu123", "hash-cu")).thenReturn(true);

        assertThatThrownBy(() -> authService.doiMatKhau("a@example.com", req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("trung mat khau cu");
    }

    @Test
    void doiMatKhau_HopLe_MaHoaVaLuuMatKhauMoi_TangTokenVersion() {
        TaiKhoan tk = TaiKhoan.builder()
                .maTK(1L).tenDangNhap("a@example.com").matKhau("hash-cu")
                .trangThai(TrangThaiTaiKhoan.ACTIVE).tokenVersion(2).build();
        ChangePasswordRequest req = new ChangePasswordRequest();
        req.setMatKhauCu("matkhaucu123");
        req.setMatKhauMoi("matkhaumoi456");

        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));
        when(passwordEncoder.matches("matkhaucu123", "hash-cu")).thenReturn(true);
        when(passwordEncoder.matches("matkhaumoi456", "hash-cu")).thenReturn(false);
        when(passwordEncoder.encode("matkhaumoi456")).thenReturn("hash-moi");

        authService.doiMatKhau("a@example.com", req);

        assertThat(tk.getMatKhau()).isEqualTo("hash-moi");
        assertThat(tk.getTokenVersion()).isEqualTo(3);
        verify(taiKhoanRepository).save(tk);
    }

    /* ===================== HO SO CA NHAN ===================== */

    private UpdateProfileRequest updateProfileRequest(String email, String soDienThoai) {
        UpdateProfileRequest req = new UpdateProfileRequest();
        req.setHoTen("Nguyen Van B");
        req.setEmail(email);
        req.setSoDienThoai(soDienThoai);
        return req;
    }

    @Test
    void layThongTinCaNhan_KhachHang_TraVeDungDuLieu() {
        TaiKhoan tk = TaiKhoan.builder().tenDangNhap("a@example.com").vaiTro(Role.KHACHHANG).build();
        KhachHang kh = KhachHang.builder().hoTen("Nguyen Van A").email("a@example.com")
                .soDienThoai("0912345678").cmndCccd("123456789").build();

        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("a@example.com")).thenReturn(Optional.of(kh));

        ProfileResponse res = authService.layThongTinCaNhan("a@example.com");

        assertThat(res.getHoTen()).isEqualTo("Nguyen Van A");
        assertThat(res.getEmail()).isEqualTo("a@example.com");
        assertThat(res.getCmndCccd()).isEqualTo("123456789");
        assertThat(res.getChucVu()).isNull();
    }

    @Test
    void layThongTinCaNhan_NhanVien_TraVeDungDuLieu() {
        TaiKhoan tk = TaiKhoan.builder().tenDangNhap("letan@qlks.com").vaiTro(Role.LETAN).build();
        NhanVien nv = NhanVien.builder().hoTen("Le Van C").soDienThoai("0900000000")
                .chucVu("Le tan").taiKhoan(tk).build();

        when(taiKhoanRepository.findByTenDangNhap("letan@qlks.com")).thenReturn(Optional.of(tk));
        when(nhanVienRepository.findByTaiKhoan_TenDangNhap("letan@qlks.com")).thenReturn(Optional.of(nv));

        ProfileResponse res = authService.layThongTinCaNhan("letan@qlks.com");

        assertThat(res.getHoTen()).isEqualTo("Le Van C");
        assertThat(res.getEmail()).isEqualTo("letan@qlks.com");
        assertThat(res.getChucVu()).isEqualTo("Le tan");
        assertThat(res.getCmndCccd()).isNull();
    }

    @Test
    void capNhatThongTinCaNhan_DoiEmail_NemLoi() {
        TaiKhoan tk = TaiKhoan.builder().tenDangNhap("a@example.com").vaiTro(Role.KHACHHANG).build();
        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));

        assertThatThrownBy(() -> authService.capNhatThongTinCaNhan(
                "a@example.com", updateProfileRequest("khac@example.com", "0912345678")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khong the thay doi email");

        verifyNoInteractions(khachHangRepository, nhanVienRepository);
    }

    @Test
    void capNhatThongTinCaNhan_KhachHang_SoDienThoaiDaTonTai_NemLoi() {
        TaiKhoan tk = TaiKhoan.builder().tenDangNhap("a@example.com").vaiTro(Role.KHACHHANG).build();
        KhachHang kh = KhachHang.builder().hoTen("Nguyen Van A").email("a@example.com")
                .soDienThoai("0912345678").build();

        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("a@example.com")).thenReturn(Optional.of(kh));
        when(khachHangRepository.existsBySoDienThoai("0999999999")).thenReturn(true);

        assertThatThrownBy(() -> authService.capNhatThongTinCaNhan(
                "a@example.com", updateProfileRequest("a@example.com", "0999999999")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da duoc su dung");

        verify(khachHangRepository, never()).save(any());
    }

    @Test
    void capNhatThongTinCaNhan_KhachHang_HopLe_CapNhatThanhCong() {
        TaiKhoan tk = TaiKhoan.builder().tenDangNhap("a@example.com").vaiTro(Role.KHACHHANG).build();
        KhachHang kh = KhachHang.builder().hoTen("Nguyen Van A").email("a@example.com")
                .soDienThoai("0912345678").build();

        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));
        when(khachHangRepository.findByTaiKhoan_TenDangNhap("a@example.com")).thenReturn(Optional.of(kh));
        when(khachHangRepository.existsBySoDienThoai("0999999999")).thenReturn(false);

        ProfileResponse res = authService.capNhatThongTinCaNhan(
                "a@example.com", updateProfileRequest("a@example.com", "0999999999"));

        assertThat(kh.getHoTen()).isEqualTo("Nguyen Van B");
        assertThat(kh.getSoDienThoai()).isEqualTo("0999999999");
        assertThat(res.getHoTen()).isEqualTo("Nguyen Van B");
        verify(khachHangRepository).save(kh);
    }

    @Test
    void capNhatThongTinCaNhan_NhanVien_HopLe_CapNhatThanhCong() {
        TaiKhoan tk = TaiKhoan.builder().tenDangNhap("letan@qlks.com").vaiTro(Role.LETAN).build();
        NhanVien nv = NhanVien.builder().hoTen("Le Van C").soDienThoai("0900000000")
                .chucVu("Le tan").taiKhoan(tk).build();

        when(taiKhoanRepository.findByTenDangNhap("letan@qlks.com")).thenReturn(Optional.of(tk));
        when(nhanVienRepository.findByTaiKhoan_TenDangNhap("letan@qlks.com")).thenReturn(Optional.of(nv));

        ProfileResponse res = authService.capNhatThongTinCaNhan(
                "letan@qlks.com", updateProfileRequest("letan@qlks.com", "0911111111"));

        assertThat(nv.getHoTen()).isEqualTo("Nguyen Van B");
        assertThat(nv.getSoDienThoai()).isEqualTo("0911111111");
        assertThat(res.getChucVu()).isEqualTo("Le tan");
        verify(nhanVienRepository).save(nv);
    }
}
