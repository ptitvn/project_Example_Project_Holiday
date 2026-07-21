package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.LoaiPhongRequest;
import com.example.qlksbackend.dto.LoaiPhongResponse;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.LoaiPhongRepository;
import com.example.qlksbackend.repository.PhongRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** QL12 - Quan ly Loai phong (Task Breakdown - Ngay 3, dong 11). */
@Service
@RequiredArgsConstructor
public class LoaiPhongService {

    private final LoaiPhongRepository loaiPhongRepository;
    private final PhongRepository phongRepository;

    public List<LoaiPhongResponse> danhSach() {
        return loaiPhongRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public LoaiPhongResponse tao(LoaiPhongRequest req) {
        if (loaiPhongRepository.existsByTenLoaiPhongIgnoreCase(req.getTenLoaiPhong())) {
            throw new ApiException("Ten loai phong nay da ton tai.", "MSG02");
        }
        LoaiPhong lp = LoaiPhong.builder()
                .tenLoaiPhong(req.getTenLoaiPhong())
                .giaTheoGio(req.getGiaTheoGio())
                .giaTheoNgay(req.getGiaTheoNgay())
                .sucChua(req.getSucChua())
                .moTa(req.getMoTa())
                .build();
        loaiPhongRepository.save(lp);
        return toResponse(lp);
    }

    @Transactional
    public LoaiPhongResponse sua(Long maLoaiPhong, LoaiPhongRequest req) {
        LoaiPhong lp = timLoaiPhong(maLoaiPhong);
        lp.setTenLoaiPhong(req.getTenLoaiPhong());
        lp.setGiaTheoGio(req.getGiaTheoGio());
        lp.setGiaTheoNgay(req.getGiaTheoNgay());
        lp.setSucChua(req.getSucChua());
        lp.setMoTa(req.getMoTa());
        return toResponse(lp);
    }

    @Transactional
    public void xoa(Long maLoaiPhong) {
        LoaiPhong lp = timLoaiPhong(maLoaiPhong);
        long soPhongDangDung = phongRepository.countByLoaiPhong_MaLoaiPhong(maLoaiPhong);
        if (soPhongDangDung > 0) {
            throw new ApiException(
                    "Khong the xoa loai phong dang duoc " + soPhongDangDung + " phong su dung.", "MSG02");
        }
        loaiPhongRepository.delete(lp);
    }

    private LoaiPhong timLoaiPhong(Long id) {
        return loaiPhongRepository.findById(id)
                .orElseThrow(() -> new ApiException("Khong tim thay loai phong.", "MSG02"));
    }

    private LoaiPhongResponse toResponse(LoaiPhong lp) {
        return new LoaiPhongResponse(
                lp.getMaLoaiPhong(), lp.getTenLoaiPhong(), lp.getGiaTheoGio(),
                lp.getGiaTheoNgay(), lp.getSucChua(), lp.getMoTa());
    }
}
