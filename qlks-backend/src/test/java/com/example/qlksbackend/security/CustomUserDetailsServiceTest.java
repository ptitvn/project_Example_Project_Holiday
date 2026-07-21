package com.example.qlksbackend.security;

import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

/**
 * Test case QL02 (Dang nhap): tai khoan bi khoa, tai khoan khong ton tai.
 * (Task Breakdown - Ngay 2, dong 6: "Test case: dang nhap dung/sai mat khau, tai khoan bi khoa...")
 */
@ExtendWith(MockitoExtension.class)
class CustomUserDetailsServiceTest {

    @Mock
    private TaiKhoanRepository taiKhoanRepository;

    private CustomUserDetailsService service;

    @Test
    void taiKhoanActive_TraVeUserDetails_EnabledVaKhongBiKhoa() {
        service = new CustomUserDetailsService(taiKhoanRepository);
        TaiKhoan tk = TaiKhoan.builder()
                .tenDangNhap("a@example.com").matKhau("hash").vaiTro(Role.KHACHHANG)
                .trangThai(TrangThaiTaiKhoan.ACTIVE).build();
        when(taiKhoanRepository.findByTenDangNhap("a@example.com")).thenReturn(Optional.of(tk));

        UserDetails user = service.loadUserByUsername("a@example.com");

        assertThat(user.isEnabled()).isTrue();
        assertThat(user.isAccountNonLocked()).isTrue();
        assertThat(user.getAuthorities()).extracting(Object::toString).containsExactly("ROLE_KHACHHANG");
    }

    @Test
    void taiKhoanBiKhoa_TraVeUserDetails_KhongEnabledVaBiKhoa() {
        service = new CustomUserDetailsService(taiKhoanRepository);
        TaiKhoan tk = TaiKhoan.builder()
                .tenDangNhap("locked@example.com").matKhau("hash").vaiTro(Role.LETAN)
                .trangThai(TrangThaiTaiKhoan.LOCKED).build();
        when(taiKhoanRepository.findByTenDangNhap("locked@example.com")).thenReturn(Optional.of(tk));

        UserDetails user = service.loadUserByUsername("locked@example.com");

        // Day chinh la nguyen nhan Spring Security nem LockedException khi dang nhap
        // bang tai khoan bi khoa (xem GlobalExceptionHandler.handleLocked).
        assertThat(user.isEnabled()).isFalse();
        assertThat(user.isAccountNonLocked()).isFalse();
    }

    @Test
    void taiKhoanKhongTonTai_NemUsernameNotFoundException() {
        service = new CustomUserDetailsService(taiKhoanRepository);
        when(taiKhoanRepository.findByTenDangNhap("khong-ton-tai@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.loadUserByUsername("khong-ton-tai@example.com"))
                .isInstanceOf(UsernameNotFoundException.class);
    }
}
