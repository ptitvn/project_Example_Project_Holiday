package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.DichVu;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DichVuRepository extends JpaRepository<DichVu, Long> {
    boolean existsByTenDichVuIgnoreCase(String tenDichVu);
}
