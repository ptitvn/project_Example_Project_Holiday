package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PhongRepository extends JpaRepository<Phong, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<Phong> findForUpdateByMaPhong(Long maPhong);

    boolean existsBySoPhong(String soPhong);
    Optional<Phong> findBySoPhong(String soPhong);
    List<Phong> findBySoPhongContainingIgnoreCase(String soPhong);
    List<Phong> findByTrangThai(TrangThaiPhong trangThai);
    long countByLoaiPhong_MaLoaiPhong(Long maLoaiPhong);
}
