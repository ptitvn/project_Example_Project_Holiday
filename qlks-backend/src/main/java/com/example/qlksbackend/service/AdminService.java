package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.CreateNhanVienRequest;
import com.example.qlksbackend.dto.NhanVienResponse;
import com.example.qlksbackend.dto.UpdateNhanVienRequest;
import com.example.qlksbackend.entity.NhanVien;
import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.NhanVienRepository;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final NhanVienRepository nhanVienRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Admin tao truc tiep tai khoan Nhan vien (LETAN) hoac Admin khac (ADMIN).
     * Khong qua duyet, Admin tu gan Role khi tao.
     * (Task Breakdown - Ngay 2, dong 4)
     */
    @Transactional
    public NhanVienResponse createNhanVien(CreateNhanVienRequest req) {
        if (req.getVaiTro() == Role.KHACHHANG) {
            throw new ApiException(
                    "Khong the tao tai khoan Khach hang bang chuc nang nay - khach hang tu dang ky qua /api/auth/register.",
                    "MSG02");
        }
        if (taiKhoanRepository.existsByTenDangNhap(req.getEmail())) {
            throw new ApiException("Email nay da duoc su dung.", "MSG02");
        }

        TaiKhoan taiKhoan = TaiKhoan.builder()
                .tenDangNhap(req.getEmail())
                .matKhau(passwordEncoder.encode(req.getMatKhau()))
                .vaiTro(req.getVaiTro())
                .trangThai(TrangThaiTaiKhoan.ACTIVE)
                .build();
        taiKhoanRepository.save(taiKhoan);

        NhanVien nv = NhanVien.builder()
                .taiKhoan(taiKhoan)
                .hoTen(req.getHoTen())
                .soDienThoai(req.getSoDienThoai())
                .chucVu(req.getChucVu())
                .build();
        nhanVienRepository.save(nv);

        return toResponse(nv);
    }

    /** QL16 - Xem danh sach nhan vien (Admin). */
    @Transactional(readOnly = true)
    public List<NhanVienResponse> listNhanVien() {
        return nhanVienRepository.findAll().stream().map(this::toResponse).toList();
    }

    /** Sua ho so nhan vien (ho ten / sdt / chuc vu). Khong doi email/vai tro o day. */
    @Transactional
    public NhanVienResponse updateNhanVien(Long maNV, UpdateNhanVienRequest req) {
        NhanVien nv = timNhanVien(maNV);
        nv.setHoTen(req.getHoTen());
        nv.setSoDienThoai(req.getSoDienThoai());
        nv.setChucVu(req.getChucVu());
        return toResponse(nv);
    }

    /** Khoa tai khoan nhan vien - chan neu la ADMIN dang hoat dong cuoi cung. */
    @Transactional
    public NhanVienResponse lockNhanVien(Long maNV) {
        NhanVien nv = timNhanVien(maNV);
        chanNeuLaAdminDuyNhat(nv, "khoa");
        nv.getTaiKhoan().setTrangThai(TrangThaiTaiKhoan.LOCKED);
        return toResponse(nv);
    }

    /** Mo khoa tai khoan nhan vien. */
    @Transactional
    public NhanVienResponse unlockNhanVien(Long maNV) {
        NhanVien nv = timNhanVien(maNV);
        nv.getTaiKhoan().setTrangThai(TrangThaiTaiKhoan.ACTIVE);
        return toResponse(nv);
    }

    /** Xoa han nhan vien - chan neu la ADMIN dang hoat dong cuoi cung. */
    @Transactional
    public void deleteNhanVien(Long maNV) {
        NhanVien nv = timNhanVien(maNV);
        chanNeuLaAdminDuyNhat(nv, "xoa");
        nhanVienRepository.delete(nv);
        taiKhoanRepository.delete(nv.getTaiKhoan());
    }

    /** Khong cho khoa/xoa neu day la tai khoan ADMIN dang hoat dong CUOI CUNG cua he thong. */
    private void chanNeuLaAdminDuyNhat(NhanVien nv, String hanhDong) {
        if (nv.getTaiKhoan().getVaiTro() != Role.ADMIN) {
            return;
        }
        long soAdminDangHoatDong = taiKhoanRepository.findAll().stream()
                .filter(tk -> tk.getVaiTro() == Role.ADMIN && tk.getTrangThai() == TrangThaiTaiKhoan.ACTIVE)
                .count();
        if (soAdminDangHoatDong <= 1) {
            throw new ApiException("Khong the " + hanhDong + " tai khoan Admin duy nhat con lai cua he thong.", "MSG02");
        }
    }

    private NhanVien timNhanVien(Long maNV) {
        return nhanVienRepository.findById(maNV)
                .orElseThrow(() -> new ApiException("Khong tim thay nhan vien.", "MSG02"));
    }

    private NhanVienResponse toResponse(NhanVien nv) {
        return new NhanVienResponse(
                nv.getMaNV(),
                nv.getTaiKhoan().getTenDangNhap(),
                nv.getHoTen(),
                nv.getSoDienThoai(),
                nv.getChucVu(),
                nv.getTaiKhoan().getVaiTro(),
                nv.getTaiKhoan().getTrangThai()
        );
    }
}