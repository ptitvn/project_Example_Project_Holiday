package com.example.qlksbackend.entity;

/**
 * Trang thai phong - cot TrangThai (bang Phong).
 * TRONG = phong trong, san sang nhan khach.
 * DA_DAT = phong da co khach dat truoc (online hoac tai quay nhung chua check-in).
 * DANG_O = dang co khach luu tru (tuong duong "Co khach" trong SRS).
 * DANG_DON = dang don dep sau khi khach tra phong, chua san sang don khach moi.
 */
public enum TrangThaiPhong {
    TRONG,
    DA_DAT,
    DANG_O,
    DANG_DON
}
