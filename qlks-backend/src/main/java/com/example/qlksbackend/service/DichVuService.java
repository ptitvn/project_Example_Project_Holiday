package com.example.qlksbackend.service;

import com.example.qlksbackend.dto.DichVuRequest;
import com.example.qlksbackend.dto.DichVuResponse;
import com.example.qlksbackend.entity.DichVu;
import com.example.qlksbackend.exception.ApiException;
import com.example.qlksbackend.repository.DichVuRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** QL14 - Quan ly Dich vu di kem (Task Breakdown - Ngay 4, dong 16). */
@Service
@RequiredArgsConstructor
public class DichVuService {

    private final DichVuRepository dichVuRepository;

    public List<DichVuResponse> danhSach() {
        return dichVuRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public DichVuResponse tao(DichVuRequest req) {
        if (dichVuRepository.existsByTenDichVuIgnoreCase(req.getTenDichVu())) {
            throw new ApiException("Ten dich vu nay da ton tai.", "MSG02");
        }
        DichVu dv = DichVu.builder()
                .tenDichVu(req.getTenDichVu())
                .donGia(req.getDonGia())
                .moTa(req.getMoTa())
                .build();
        dichVuRepository.save(dv);
        return toResponse(dv);
    }

    @Transactional
    public DichVuResponse sua(Long maDV, DichVuRequest req) {
        DichVu dv = timDichVu(maDV);
        dv.setTenDichVu(req.getTenDichVu());
        dv.setDonGia(req.getDonGia());
        dv.setMoTa(req.getMoTa());
        return toResponse(dv);
    }

    @Transactional
    public void xoa(Long maDV) {
        dichVuRepository.delete(timDichVu(maDV));
    }

    private DichVu timDichVu(Long id) {
        return dichVuRepository.findById(id)
                .orElseThrow(() -> new ApiException("Khong tim thay dich vu.", "MSG02"));
    }

    private DichVuResponse toResponse(DichVu dv) {
        return new DichVuResponse(dv.getMaDV(), dv.getTenDichVu(), dv.getDonGia(), dv.getMoTa());
    }
}
