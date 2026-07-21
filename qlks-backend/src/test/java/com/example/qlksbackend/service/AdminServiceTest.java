package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.CreateNhanVienRequest;
import com.example.qlksbackend.dto.NhanVienResponse;
import com.example.qlksbackend.entity.NhanVien;
import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.NhanVienRepository;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Test case QL16 (Admin quan ly nhan vien): tao tai khoan nhan vien trung email.
 * (Task Breakdown - Ngay 3, dong 9: "...Admin tao tai khoan nhan vien trung.")
 */
@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private NhanVienRepository nhanVienRepository;
    @Mock private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AdminService adminService;

    private CreateNhanVienRequest req;

    @BeforeEach
    void setUp() {
        req = new CreateNhanVienRequest();
        req.setEmail("letan1@qlks.com");
        req.setMatKhau("MatKhau123");
        req.setVaiTro(Role.LETAN);
        req.setHoTen("Nguyen Thi B");
        req.setSoDienThoai("0912345678");
        req.setChucVu("Le tan ca sang");
    }

    @Test
    void taoNhanVien_EmailDaTonTai_NemLoi() {
        when(taiKhoanRepository.existsByTenDangNhap("letan1@qlks.com")).thenReturn(true);

        assertThatThrownBy(() -> adminService.createNhanVien(req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("da duoc su dung");

        verify(taiKhoanRepository, never()).save(any());
        verify(nhanVienRepository, never()).save(any());
    }

    @Test
    void taoNhanVien_VaiTroKhachHang_BiTuChoi() {
        req.setVaiTro(Role.KHACHHANG);

        assertThatThrownBy(() -> adminService.createNhanVien(req))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Khach hang");

        verifyNoInteractions(taiKhoanRepository, nhanVienRepository);
    }

    @Test
    void taoNhanVien_HopLe_LuuTaiKhoanVaNhanVien() {
        when(taiKhoanRepository.existsByTenDangNhap("letan1@qlks.com")).thenReturn(false);
        when(passwordEncoder.encode("MatKhau123")).thenReturn("hash");

        NhanVienResponse res = adminService.createNhanVien(req);

        assertThat(res.getEmail()).isEqualTo("letan1@qlks.com");
        assertThat(res.getVaiTro()).isEqualTo(Role.LETAN);
        verify(taiKhoanRepository, times(1)).save(any(TaiKhoan.class));
        verify(nhanVienRepository, times(1)).save(any(NhanVien.class));
    }

    @Test
    void khoaTaiKhoan_AdminDuyNhatConLai_KhongChoKhoa() {
        TaiKhoan tkAdmin = TaiKhoan.builder()
                .maTK(1L).tenDangNhap("admin@qlks.com").vaiTro(Role.ADMIN)
                .trangThai(TrangThaiTaiKhoan.ACTIVE).build();
        NhanVien nv = NhanVien.builder().maNV(1L).taiKhoan(tkAdmin).hoTen("Admin Duy Nhat").build();

        when(nhanVienRepository.findById(1L)).thenReturn(java.util.Optional.of(nv));
        when(taiKhoanRepository.findAll()).thenReturn(List.of(tkAdmin));

        assertThatThrownBy(() -> adminService.lockNhanVien(1L))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Admin duy nhat");
    }

    @Test
    void khoaTaiKhoan_ConAdminKhac_ChoKhoaBinhThuong() {
        TaiKhoan tkAdmin1 = TaiKhoan.builder()
                .maTK(1L).tenDangNhap("admin1@qlks.com").vaiTro(Role.ADMIN)
                .trangThai(TrangThaiTaiKhoan.ACTIVE).build();
        TaiKhoan tkAdmin2 = TaiKhoan.builder()
                .maTK(2L).tenDangNhap("admin2@qlks.com").vaiTro(Role.ADMIN)
                .trangThai(TrangThaiTaiKhoan.ACTIVE).build();
        NhanVien nv = NhanVien.builder().maNV(1L).taiKhoan(tkAdmin1).hoTen("Admin 1").build();

        when(nhanVienRepository.findById(1L)).thenReturn(java.util.Optional.of(nv));
        when(taiKhoanRepository.findAll()).thenReturn(List.of(tkAdmin1, tkAdmin2));

        NhanVienResponse res = adminService.lockNhanVien(1L);

        assertThat(res.getTrangThai()).isEqualTo(TrangThaiTaiKhoan.LOCKED);
    }
}
