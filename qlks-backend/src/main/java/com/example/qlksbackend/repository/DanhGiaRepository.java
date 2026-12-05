package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.DanhGia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DanhGiaRepository extends JpaRepository<DanhGia, Long> {
    boolean existsByDatPhong_MaDatPhong(Long maDatPhong);

    /** Danh sach ma dat phong ma khach hang (theo tenDangNhap) da gui danh gia. */
    @Query("select dg.datPhong.maDatPhong from DanhGia dg " +
            "where dg.datPhong.khachHang.taiKhoan.tenDangNhap = :tenDangNhap")
    List<Long> findMaDatPhongDaDanhGia(@Param("tenDangNhap") String tenDangNhap);

    List<DanhGia> findAllByOrderByNgayDanhGiaDesc();
}
