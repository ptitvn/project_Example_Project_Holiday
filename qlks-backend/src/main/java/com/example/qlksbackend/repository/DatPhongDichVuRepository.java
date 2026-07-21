package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.DatPhongDichVu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DatPhongDichVuRepository extends JpaRepository<DatPhongDichVu, Long> {
    List<DatPhongDichVu> findByDatPhong_MaDatPhong(Long maDatPhong);
}
