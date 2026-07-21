package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.HoaDon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface HoaDonRepository extends JpaRepository<HoaDon, Long> {
    Optional<HoaDon> findByDatPhong_MaDatPhong(Long maDatPhong);
    boolean existsByDatPhong_MaDatPhong(Long maDatPhong);

    List<HoaDon> findByNgayLapBetweenOrderByNgayLapDesc(LocalDateTime tuNgay, LocalDateTime denNgay);
}
