/** Vai trò tài khoản - phải khớp enum Role.java bên Backend. */
export type Role = "KHACHHANG" | "LETAN" | "ADMIN";

/** Khung response chuẩn hoá của Backend (ApiResponse<T>.java). */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  code: string;
  data: T;
}

export interface LoginRequest {
  tenDangNhap: string;
  matKhau: string;
}

export interface LoginResponseData {
  token: string;
  tenDangNhap: string;
  vaiTro: Role;
  expiresInMs: number;
}

export interface RegisterRequest {
  hoTen: string;
  email: string;
  soDienThoai: string;
  matKhau: string;
  xacNhanMatKhau: string;
  cmndCccd: string | null;
}

export interface Session {
  token: string;
  role: Role;
  username: string;
}

/* ================= QL16 - Quan ly Nhan vien (Ngay 2-3) ================= */

export interface NhanVien {
  maNV: number;
  email: string;
  hoTen: string;
  soDienThoai: string | null;
  chucVu: string | null;
  vaiTro: Role;
  trangThai: "ACTIVE" | "LOCKED";
}

export interface CreateNhanVienRequest {
  email: string;
  matKhau: string;
  vaiTro: "LETAN" | "ADMIN";
  hoTen: string;
  soDienThoai: string;
  chucVu: string;
}

export interface UpdateNhanVienRequest {
  hoTen: string;
  soDienThoai: string;
  chucVu: string;
}

/* ================= Doi mat khau (Ngay 2-3) ================= */

export interface ChangePasswordRequest {
  matKhauCu: string;
  matKhauMoi: string;
}

/* ================= QL12/13 - Loai phong & Phong (Ngay 3-4) ================= */
export type TrangThaiPhong = "TRONG" | "DA_DAT" | "DANG_O" | "DANG_DON";

export interface LoaiPhong {
  maLoaiPhong: number;
  tenLoaiPhong: string;
  giaTheoGio: number;
  giaTheoNgay: number;
  sucChua: number | null;
  moTa: string | null;
}

export interface LoaiPhongRequest {
  tenLoaiPhong: string;
  giaTheoGio: number;
  giaTheoNgay: number;
  sucChua: number | null;
  moTa: string;
}

export interface Phong {
  maPhong: number;
  soPhong: string;
  tang: number | null;
  trangThai: TrangThaiPhong;
  loaiPhong: LoaiPhong;
}

export interface PhongRequest {
  soPhong: string;
  tang: number | null;
  maLoaiPhong: number;
}

/* ================= QL14 - Dich vu (Ngay 4) ================= */

export interface DichVu {
  maDV: number;
  tenDichVu: string;
  donGia: number;
  moTa: string | null;
}

export interface DichVuRequest {
  tenDichVu: string;
  donGia: number;
  moTa: string;
}

/* ================= QL - Dat phong (Ngay 5-6) ================= */

export type TrangThaiDatPhong = "CHO_XAC_NHAN" | "DA_XAC_NHAN" | "DA_CHECKIN" | "DA_CHECKOUT" | "DA_HUY";
export type HinhThucThue = "THEO_GIO" | "THEO_NGAY";

export interface DatPhongResponse {
  maDatPhong: number;
  phong: Phong;
  tenKhach: string;
  soDienThoaiKhach: string;
  hinhThucThue: HinhThucThue;
  ngayGioNhanDuKien: string; // ISO datetime
  ngayGioTraDuKien: string;
  trangThai: TrangThaiDatPhong;
  ghiChu: string | null;
  ngayTao: string;
  tamTinh: number;
}

export interface DatPhongOnlineRequest {
  maPhong: number;
  hinhThucThue: HinhThucThue;
  ngayGioNhanDuKien: string; // ISO datetime, vd "2026-07-20T14:00:00"
  ngayGioTraDuKien: string;
  ghiChu?: string;
}

export interface DatPhongTaiQuayRequest {
  maPhong: number;
  hinhThucThue: HinhThucThue;
  ngayGioNhanDuKien: string;
  ngayGioTraDuKien: string;
  hoTenKhach: string;
  soDienThoaiKhach: string;
  ghiChu?: string;
}

/* ================= QL - Hoa don & Doanh thu (Ngay 7) ================= */

export interface ChiTietHoaDon {
  maCTHD: number;
  tenNoiDung: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
}

export interface HoaDon {
  maHoaDon: number;
  maDatPhong: number;
  tenKhach: string;
  soPhong: string;
  ngayCheckIn: string;
  ngayCheckOut: string;
  tongTienPhong: number;
  tongTienDichVu: number;
  thueVAT: number;
  giamGia: number;
  tongThanhToan: number;
  ngayTao: string;
  hinhThucThanhToan: "TIEN_MAT" | "CHUYEN_KHOAN" | "THE";
  chiTiet: ChiTietHoaDon[];
}

export interface RevenueStats {
  tongDoanhThu: number;
  doanhThuPhong: number;
  doanhThuDichVu: number;
  soHoaDon: number;
}

export interface DoanhThuNgay {
  ngay: string;
  doanhThu: number;
}

export interface RevenueGrowth {
  danhSachNgay: DoanhThuNgay[];
  phanTramTangTruong: number;
}

/* ================= Ho so ca nhan (Profile) ================= */

export interface UserProfile {
  hoTen: string;
  email: string;
  soDienThoai: string;
  vaiTro: Role;
  cmndCccd?: string | null;
  chucVu?: string | null;
}

export interface UpdateProfileRequest {
  hoTen: string;
  email: string;
  soDienThoai: string;
}

/* ================= QL - Danh gia (Ngay 7) ================= */

export interface DanhGiaRequest {
  maDatPhong: number;
  soSao: number;
  noiDung: string;
}

export interface DanhGia {
  maDanhGia: number;
  maDatPhong: number;
  tenKhach: string;
  soSao: number;
  noiDung: string;
  ngayTao: string;
}

/* ================= LT - Ghi chu ban giao ca truc ================= */

export interface GhiChuCaTruc {
  maGhiChu: number;
  noiDung: string;
  tenNguoiTao: string;
  ngayTao: string;
}
/* ================= QL - Danh gia (Ngay 7) ================= */

export interface DanhGiaRequest {
  maDatPhong: number;
  soSao: number;
  noiDung: string;
}

export interface DanhGia {
  maDanhGia: number;
  maDatPhong: number;
  tenKhach: string;
  soSao: number;
  noiDung: string;
  ngayTao: string;
}