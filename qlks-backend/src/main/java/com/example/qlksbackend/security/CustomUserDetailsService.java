package com.example.qlksbackend.security;

import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final TaiKhoanRepository taiKhoanRepository;

    @Override
    public UserDetails loadUserByUsername(String tenDangNhap) throws UsernameNotFoundException {
        TaiKhoan tk = taiKhoanRepository.findByTenDangNhap(tenDangNhap)
                .orElseThrow(() -> new UsernameNotFoundException("Khong tim thay tai khoan: " + tenDangNhap));

        boolean enabled = tk.getTrangThai() == TrangThaiTaiKhoan.ACTIVE;

        return new User(
                tk.getTenDangNhap(),
                tk.getMatKhau(),
                enabled,
                true,
                true,
                enabled, // accountNonLocked = false neu tai khoan bi khoa (MSG-tuong tu "tai khoan bi khoa")
                List.of(new SimpleGrantedAuthority("ROLE_" + tk.getVaiTro().name()))
        );
    }
}
