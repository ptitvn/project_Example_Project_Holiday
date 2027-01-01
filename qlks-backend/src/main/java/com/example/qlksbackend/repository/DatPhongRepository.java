package com.example.qlksbackend.repository;

import com.example.qlksbackend.entity.DatPhong;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface DatPhongRepository extends JpaRepository<DatPhong, Long> {

    /**
     * Kiem tra 1 phong co dang bi trung lich voi khoang [ngayGioNhan, ngayGioTra) hay khong.
     * Chi tinh cac don dat phong CON HIEU LUC (bo qua Da huy / Da checkout vi phong da duoc giai phong).
     * 2 khoang thoi gian trung nhau khi: batDau1 < ketThuc2 VA batDau2 < ketThuc1.
     * (Task Breakdown - Ngay 5: Logic kiem tra trung lich dat phong)
     */
    @Query("SELECT COUNT(d) > 0 FROM DatPhong d WHERE d.phong.maPhong = :maPhong " +
            "AND d.trangThai NOT IN :trangThaiKhongChan " +
            "AND d.ngayGioNhanDuKien < :ngayGioTra AND :ngayGioNhan < d.ngayGioTraDuKien")
    boolean existsTrungLich(@Param("maPhong") Long maPhong,
                            @Param("ngayGioNhan") LocalDateTime ngayGioNhan,
                            @Param("ngayGioTra") LocalDateTime ngayGioTra,
                            @Param("trangThaiKhongChan") List<TrangThaiDatPhong> trangThaiKhongChan);

    @Query("SELECT COUNT(d) > 0 FROM DatPhong d WHERE d.phong.maPhong = :maPhong " +
            "AND d.maDatPhong <> :maDatPhongHienTai " +
            "AND d.trangThai NOT IN :trangThaiKhongChan " +
            "AND d.ngayGioNhanDuKien < :ngayGioTra AND :ngayGioNhan < d.ngayGioTraDuKien")
    boolean existsTrungLichTruDonHienTai(@Param("maPhong") Long maPhong,
                                         @Param("maDatPhongHienTai") Long maDatPhongHienTai,
                                         @Param("ngayGioNhan") LocalDateTime ngayGioNhan,
                                         @Param("ngayGioTra") LocalDateTime ngayGioTra,
                                         @Param("trangThaiKhongChan") List<TrangThaiDatPhong> trangThaiKhongChan);

    boolean existsByPhong_MaPhongAndTrangThaiIn(Long maPhong, List<TrangThaiDatPhong> trangThai);

    /** QL - Khach hang xem danh sach don dat phong cua chinh minh (Ngay 6, dong 24). */
    List<DatPhong> findByKhachHang_MaKHOrderByNgayGioNhanDuKienDesc(Long maKH);

    /** Le tan xem toan bo don dat phong, moi nhat truoc, phuc vu tiep nhan/xu ly. */
    List<DatPhong> findAllByOrderByNgayTaoDesc();
}
