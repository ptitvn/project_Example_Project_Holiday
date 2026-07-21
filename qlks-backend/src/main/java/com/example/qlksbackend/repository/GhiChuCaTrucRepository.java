package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.GhiChuCaTruc;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GhiChuCaTrucRepository extends JpaRepository<GhiChuCaTruc, Long> {
    /** Lay 10 ghi chu moi nhat de hien thi o Bang dieu khien Le tan. */
    List<GhiChuCaTruc> findTop10ByOrderByNgayTaoDesc();
}
