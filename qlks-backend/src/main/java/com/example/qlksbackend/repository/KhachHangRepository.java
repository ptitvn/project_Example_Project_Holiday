package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.KhachHang;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface KhachHangRepository extends JpaRepository<KhachHang, Long> {
    boolean existsByEmail(String email);
    boolean existsBySoDienThoai(String soDienThoai);

    /** Tim KhachHang tu tenDangNhap trong JWT (Authentication.getName()). */
    Optional<KhachHang> findByTaiKhoan_TenDangNhap(String tenDangNhap);
}
