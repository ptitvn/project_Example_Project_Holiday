package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.LoginRequest;
import com.example.qlksbackend.dto.LoginResponse;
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
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final KhachHangRepository khachHangRepository;
    private final NhanVienRepository nhanVienRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    /**
     * QL01 - Dang ky tai khoan Khach hang.
     * Validate: email/SDT khong trung, mat khau khop, ma hoa va luu DB.
     * (Task Breakdown - Ngay 1, dong 3)
     */
    @Transactional
    public void register(RegisterRequest req) {
        if (!req.getMatKhau().equals(req.getXacNhanMatKhau())) {
            throw new ApiException("Mat khau xac nhan khong khop.", "MSG02");
        }
        if (taiKhoanRepository.existsByTenDangNhap(req.getEmail())) {
            throw new ApiException("Email nay da duoc su dung de dang ky.", "MSG02");
        }
        if (khachHangRepository.existsByEmail(req.getEmail())) {
            throw new ApiException("Email nay da duoc su dung de dang ky.", "MSG02");
        }
        if (khachHangRepository.existsBySoDienThoai(req.getSoDienThoai())) {
            throw new ApiException("So dien thoai nay da duoc su dung de dang ky.", "MSG02");
        }

        TaiKhoan taiKhoan = TaiKhoan.builder()
                .tenDangNhap(req.getEmail())
                .matKhau(passwordEncoder.encode(req.getMatKhau()))
                .vaiTro(Role.KHACHHANG)
                .trangThai(TrangThaiTaiKhoan.ACTIVE)
                .build();
        taiKhoanRepository.save(taiKhoan);

        KhachHang khachHang = KhachHang.builder()
                .taiKhoan(taiKhoan)
                .hoTen(req.getHoTen())
                .soDienThoai(req.getSoDienThoai())
                .email(req.getEmail())
                .cmndCccd(req.getCmndCccd())
                .build();
        khachHangRepository.save(khachHang);
    }

    /**
     * QL02 - Dang nhap, sinh JWT token.
     * (Task Breakdown - Ngay 1, dong 1)
     */
    public LoginResponse login(LoginRequest req) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getTenDangNhap(), req.getMatKhau())
        );

        TaiKhoan taiKhoan = taiKhoanRepository.findByTenDangNhap(req.getTenDangNhap())
                .orElseThrow(() -> new ApiException("Tai khoan khong ton tai.", "MSG02"));

        String token = jwtUtil.generateToken(
                taiKhoan.getTenDangNhap(), taiKhoan.getVaiTro().name(), taiKhoan.getTokenVersion());

        return new LoginResponse(token, taiKhoan.getTenDangNhap(), taiKhoan.getVaiTro(), jwtUtil.getExpirationMs());
    }

    /**
     * Doi mat khau cho tai khoan dang dang nhap.
     * (Task Breakdown - Ngay 2, dong 7)
     */
    @Transactional
    public void doiMatKhau(String tenDangNhap, com.example.qlksbackend.dto.ChangePasswordRequest req) {
        TaiKhoan taiKhoan = taiKhoanRepository.findByTenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Tai khoan khong ton tai.", "MSG02"));

        if (!passwordEncoder.matches(req.getMatKhauCu(), taiKhoan.getMatKhau())) {
            throw new ApiException("Mat khau hien tai khong dung.", "MSG02");
        }
        if (passwordEncoder.matches(req.getMatKhauMoi(), taiKhoan.getMatKhau())) {
            throw new ApiException("Mat khau moi khong duoc trung mat khau cu.", "MSG02");
        }

        taiKhoan.setMatKhau(passwordEncoder.encode(req.getMatKhauMoi()));
        taiKhoan.setTokenVersion(taiKhoan.getTokenVersion() + 1);
        taiKhoanRepository.save(taiKhoan);
    }

    /**
     * Ho so ca nhan - dung chung cho ca 3 vai tro (KHACHHANG / LETAN / ADMIN).
     * KhachHang duoc luu o bang khach_hang, LeTan/Admin duoc luu o bang nhan_vien.
     */
    @Transactional(readOnly = true)
    public ProfileResponse layThongTinCaNhan(String tenDangNhap) {
        TaiKhoan taiKhoan = taiKhoanRepository.findByTenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Tai khoan khong ton tai.", "MSG02"));

        if (taiKhoan.getVaiTro() == Role.KHACHHANG) {
            KhachHang kh = khachHangRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                    .orElseThrow(() -> new ApiException("Khong tim thay ho so khach hang.", "MSG02"));
            return new ProfileResponse(kh.getHoTen(), kh.getEmail(), kh.getSoDienThoai(),
                    taiKhoan.getVaiTro(), kh.getCmndCccd(), null);
        }

        NhanVien nv = nhanVienRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so nhan vien.", "MSG02"));
        return new ProfileResponse(nv.getHoTen(), taiKhoan.getTenDangNhap(), nv.getSoDienThoai(),
                taiKhoan.getVaiTro(), null, nv.getChucVu());
    }

    /**
     * Cap nhat Ho so ca nhan (Ho ten / SDT). Email KHONG duoc thay doi qua API nay vi
     * dang duoc dung lam tenDangNhap de xac thuc JWT (doi email se lam JWT dang dung bi vo hieu
     * ngay lap tuc do JwtAuthFilter khong con tim thay tai khoan theo ten dang nhap cu).
     */
    @Transactional
    public ProfileResponse capNhatThongTinCaNhan(String tenDangNhap, UpdateProfileRequest req) {
        TaiKhoan taiKhoan = taiKhoanRepository.findByTenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Tai khoan khong ton tai.", "MSG02"));

        if (!req.getEmail().trim().equalsIgnoreCase(tenDangNhap)) {
            throw new ApiException(
                    "Khong the thay doi email dang nhap tai day. Vui long lien he Admin neu can ho tro.", "MSG02");
        }

        if (taiKhoan.getVaiTro() == Role.KHACHHANG) {
            KhachHang kh = khachHangRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                    .orElseThrow(() -> new ApiException("Khong tim thay ho so khach hang.", "MSG02"));

            if (!req.getSoDienThoai().equals(kh.getSoDienThoai())
                    && khachHangRepository.existsBySoDienThoai(req.getSoDienThoai())) {
                throw new ApiException("So dien thoai nay da duoc su dung.", "MSG02");
            }

            kh.setHoTen(req.getHoTen());
            kh.setSoDienThoai(req.getSoDienThoai());
            khachHangRepository.save(kh);
            return new ProfileResponse(kh.getHoTen(), kh.getEmail(), kh.getSoDienThoai(),
                    taiKhoan.getVaiTro(), kh.getCmndCccd(), null);
        }

        NhanVien nv = nhanVienRepository.findByTaiKhoan_TenDangNhap(tenDangNhap)
                .orElseThrow(() -> new ApiException("Khong tim thay ho so nhan vien.", "MSG02"));
        nv.setHoTen(req.getHoTen());
        nv.setSoDienThoai(req.getSoDienThoai());
        nhanVienRepository.save(nv);
        return new ProfileResponse(nv.getHoTen(), taiKhoan.getTenDangNhap(), nv.getSoDienThoai(),
                taiKhoan.getVaiTro(), null, nv.getChucVu());
    }
}