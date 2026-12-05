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

/* ================= QL16 - Quản lý Nhân viên ================= */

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

/* ================= Đổi mật khẩu ================= */

export interface ChangePasswordRequest {
  matKhauCu: string;
  matKhauMoi: string;
}

/* ================= QL12/13 - Loại phòng & Phòng ================= */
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

export interface TimPhongFilters {
  soPhong?: string;
  trangThai?: TrangThaiPhong;
  maLoaiPhong?: number;
  soNguoi?: number;
  giaToiDa?: number;
  ngayGioNhan?: string;
  ngayGioTra?: string;
}

/* ================= QL14 - Dịch vụ ================= */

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

export interface DatPhongDichVuItem {
  maDPDV: number;
  maDV: number;
  tenDichVu: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
}

/* ================= QL - Đặt phòng & Nghiệp vụ nâng cao ================= */

export type TrangThaiDatPhong = "CHO_XAC_NHAN" | "DA_XAC_NHAN" | "DA_CHECKIN" | "DA_CHECKOUT" | "DA_HUY";
export type HinhThucThue = "THEO_GIO" | "THEO_NGAY";

export interface DatPhongResponse {
  maDatPhong: number;
  phong: Phong;
  tenKhach: string;
  soDienThoaiKhach: string;
  hinhThucThue: HinhThucThue;
  ngayGioNhanDuKien: string;
  ngayGioTraDuKien: string;
  trangThai: TrangThaiDatPhong;
  ghiChu: string | null;
  ngayTao: string;
  tamTinh: number;
}

export interface DatPhongOnlineRequest {
  maPhong: number;
  hinhThucThue: HinhThucThue;
  ngayGioNhanDuKien: string;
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
  checkInNgay?: boolean;
}

export interface DoiPhongRequest {
  maPhongMoi: number;
  lyDo?: string;
}

export interface GiaHanLuuTruRequest {
  ngayGioTraMoi: string;
  ghiChuThem?: string;
}

/* ================= QL - Hoá đơn & Doanh thu ================= */

export interface ChiTietHoaDon {
  maCTHD: number;
  tenNoiDung: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
}

export interface CheckOutSummary {
  tienPhong: number;
  tienDichVu: number;
  thue: number;
  tongTien: number;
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

/* ================= Hồ sơ cá nhân (Profile) ================= */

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

/* ================= QL - Đánh giá & Phản hồi ================= */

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

export interface DanhGiaChiTiet {
  maDG: number;
  maDatPhong: number;
  soPhong: string;
  tenLoaiPhong: string;
  tenKhach: string;
  soSao: number;
  nhanXet: string | null;
  ngayDanhGia: string;
  phanHoi: string | null;
  ngayPhanHoi: string | null;
}

export interface TongQuanDanhGia {
  diemTrungBinh: number;
  tongSoDanhGia: number;
  phanBoSao: Record<string, number>;
  danhSach: DanhGiaChiTiet[];
}

/* ================= LT - Ghi chú bàn giao ca trực ================= */

export interface GhiChuCaTruc {
  maGhiChu: number;
  noiDung: string;
  tenNguoiTao: string;
  ngayTao: string;
}

/* ================= KM - Mã khuyến mãi / Voucher ================= */

export type LoaiGiamGia = "PHAN_TRAM" | "SO_TIEN";

export interface KhuyenMai {
  maKM: number;
  maCode: string;
  tenChuongTrinh: string;
  loaiGiam: LoaiGiamGia;
  giaTri: number;
  giamToiDa: number | null;
  donToiThieu: number;
  ngayBatDau: string;
  ngayKetThuc: string;
  kichHoat: boolean;
  conHieuLuc: boolean;
  moTa: string | null;
}

export interface KhuyenMaiRequest {
  maCode: string;
  tenChuongTrinh: string;
  loaiGiam: LoaiGiamGia;
  giaTri: number;
  giamToiDa: number | null;
  donToiThieu: number;
  ngayBatDau: string;
  ngayKetThuc: string;
  kichHoat: boolean;
  moTa: string;
}

export interface ApDungKhuyenMaiResponse {
  maCode: string;
  tenChuongTrinh: string;
  soTienGiam: number;
  tongSauGiam: number;
}

/* ================= CRM - Danh bạ Khách hàng ================= */

export interface KhachHangCrm {
  idKey: string;
  maKH: number | null;
  loaiKhach: "THANH_VIEN" | "VANG_LAI";
  hoTen: string;
  soDienThoai: string;
  email: string | null;
  cmndCccd: string | null;
  soLanLuuTru: number;
  tongChiTieu: number;
  hangThanhVien: "KIM_CUONG" | "VANG" | "THAN_THIET" | "MOI";
  lanLuuTruGanNhat: string | null;
}

/* ================= Tổng quan Vận hành Thời gian thực ================= */

export interface HoatDongGanDayItem {
  loai: "DAT_PHONG" | "CHECK_IN" | "CHECK_OUT" | "DANH_GIA";
  tieuDe: string;
  moTa: string;
  thoiGian: string;
}

export interface TongQuanVanHanh {
  tongSoPhong: number;
  phongTrong: number;
  phongDaDat: number;
  phongDangO: number;
  phongDangDon: number;
  congSuatPhanTram: number;
  donChoXacNhan: number;
  khachSapDen24h: number;
  khachDangLuuTru: number;
  khachSapTraHomNay: number;
  doanhThuHomNay: number;
  doanhThuThangNay: number;
  diemDanhGiaTrungBinh: number;
  tongSoDanhGia: number;
  hoatDongGanDay: HoatDongGanDayItem[];
}
