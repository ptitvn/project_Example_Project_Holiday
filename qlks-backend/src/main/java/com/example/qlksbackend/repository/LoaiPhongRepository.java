package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.LoaiPhong;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoaiPhongRepository extends JpaRepository<LoaiPhong, Long> {
    boolean existsByTenLoaiPhongIgnoreCase(String tenLoaiPhong);
}
