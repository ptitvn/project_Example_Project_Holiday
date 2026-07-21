package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.NhanVien;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NhanVienRepository extends JpaRepository<NhanVien, Long> {
    Optional<NhanVien> findByTaiKhoan_MaTK(Long maTK);

    /** Tim NhanVien tu tenDangNhap trong JWT (Authentication.getName()) - dung cho Ho so ca nhan. */
    Optional<NhanVien> findByTaiKhoan_TenDangNhap(String tenDangNhap);
}
