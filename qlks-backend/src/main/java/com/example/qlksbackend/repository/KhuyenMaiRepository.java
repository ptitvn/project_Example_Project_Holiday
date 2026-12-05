package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.KhuyenMai;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface KhuyenMaiRepository extends JpaRepository<KhuyenMai, Long> {
    Optional<KhuyenMai> findByMaCodeIgnoreCase(String maCode);
    boolean existsByMaCodeIgnoreCase(String maCode);
    List<KhuyenMai> findAllByOrderByMaKMDesc();
}
