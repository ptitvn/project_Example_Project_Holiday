import api from "./client";
import type {
  ApDungKhuyenMaiResponse,
  ApiResponse,
  CheckOutSummary,
  DanhGiaChiTiet,
  DatPhongDichVuItem,
  DatPhongResponse,
  DatPhongTaiQuayRequest,
  DichVu,
  DoiPhongRequest,
  GhiChuCaTruc,
  GiaHanLuuTruRequest,
  HoaDon,
  KhachHangCrm,
  KhuyenMai,
  Phong,
  TongQuanDanhGia,
  TongQuanVanHanh,
  TrangThaiPhong,
} from "../types/auth";

interface SoDoPhongApiResponse {
  phongTheoTang: Record<string, Phong[]>;
  tongSoPhong: number;
}

export async function listPhongSoDo(): Promise<Phong[]> {
  const res = (await api.get("/le-tan/phong")) as unknown as ApiResponse<SoDoPhongApiResponse>;
  return Object.values(res.data.phongTheoTang).flat();
}

export async function danhDauPhongDonXong(maPhong: number): Promise<Phong> {
  const res = (await api.put(`/le-tan/phong/${maPhong}/don-xong`)) as unknown as ApiResponse<Phong>;
  return res.data;
}

export async function chuyenTrangThaiBuongPhong(maPhong: number, trangThai: TrangThaiPhong): Promise<Phong> {
  const res = (await api.put(`/le-tan/phong/${maPhong}/trang-thai`, null, {
    params: { trangThai },
  })) as unknown as ApiResponse<Phong>;
  return res.data;
}

export async function kiemTraPhongConTrong(maPhong: number, ngayGioNhan: string, ngayGioTra: string): Promise<boolean> {
  const res = (await api.get("/le-tan/dat-phong/kiem-tra-trong", {
    params: { maPhong, ngayGioNhan, ngayGioTra },
  })) as unknown as ApiResponse<boolean>;
  return res.data;
}

export async function listAllDatPhong(): Promise<DatPhongResponse[]> {
  const res = (await api.get("/le-tan/dat-phong")) as unknown as ApiResponse<DatPhongResponse[]>;
  return res.data;
}

export async function datPhongTaiQuay(payload: DatPhongTaiQuayRequest): Promise<DatPhongResponse> {
  const res = (await api.post("/le-tan/dat-phong", payload)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

export async function xacNhanDatPhong(maDatPhong: number): Promise<DatPhongResponse> {
  const res = (await api.put(`/le-tan/dat-phong/${maDatPhong}/xac-nhan`)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

export async function huyDatPhongBoiLeTan(maDatPhong: number): Promise<void> {
  await api.put(`/le-tan/dat-phong/${maDatPhong}/huy`);
}

export async function doiPhong(maDatPhong: number, payload: DoiPhongRequest): Promise<DatPhongResponse> {
  const res = (await api.put(`/le-tan/dat-phong/${maDatPhong}/doi-phong`, payload)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

export async function giaHanLuuTru(maDatPhong: number, payload: GiaHanLuuTruRequest): Promise<DatPhongResponse> {
  const res = (await api.put(`/le-tan/dat-phong/${maDatPhong}/gia-han`, payload)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

export async function checkInBooking(maDatPhong: number): Promise<DatPhongResponse> {
  const res = (await api.put(`/le-tan/dat-phong/${maDatPhong}/check-in`)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

export async function getCheckOutSummary(maDatPhong: number): Promise<CheckOutSummary> {
  const res = (await api.get(`/le-tan/dat-phong/${maDatPhong}/check-out-summary`)) as unknown as ApiResponse<CheckOutSummary>;
  return res.data;
}

export async function confirmCheckOut(maDatPhong: number, payload: { hinhThucThanhToan: string; giamGia: number }): Promise<HoaDon> {
  const res = (await api.post(`/le-tan/dat-phong/${maDatPhong}/confirm-check-out`, payload)) as unknown as ApiResponse<HoaDon>;
  return res.data;
}

export async function getHoaDonChiTietTheoDatPhong(maDatPhong: number): Promise<HoaDon> {
  const res = (await api.get(`/le-tan/dat-phong/${maDatPhong}/hoa-don-chi-tiet`)) as unknown as ApiResponse<HoaDon>;
  return res.data;
}

/* ================= Dịch vụ phòng đang ở ================= */

export async function listDichVuChoLeTan(): Promise<DichVu[]> {
  const res = (await api.get("/le-tan/dich-vu")) as unknown as ApiResponse<DichVu[]>;
  return res.data;
}

export async function listDichVuDaDung(maDatPhong: number): Promise<DatPhongDichVuItem[]> {
  const res = (await api.get(`/le-tan/dat-phong/${maDatPhong}/dich-vu`)) as unknown as ApiResponse<DatPhongDichVuItem[]>;
  return res.data;
}

export async function themDichVuPhong(maDatPhong: number, maDichVu: number, soLuong: number): Promise<void> {
  await api.post(`/le-tan/dat-phong/${maDatPhong}/dich-vu`, { maDichVu, soLuong });
}

export async function xoaDichVuDaDung(maDatPhong: number, maDPDV: number): Promise<void> {
  await api.delete(`/le-tan/dat-phong/${maDatPhong}/dich-vu/${maDPDV}`);
}

/* ================= Ghi chú bàn giao ca ================= */

export async function listGhiChuCaTruc(): Promise<GhiChuCaTruc[]> {
  const res = (await api.get("/le-tan/ghi-chu")) as unknown as ApiResponse<GhiChuCaTruc[]>;
  return res.data;
}

export async function themGhiChuCaTruc(noiDung: string): Promise<GhiChuCaTruc> {
  const res = (await api.post("/le-tan/ghi-chu", { noiDung })) as unknown as ApiResponse<GhiChuCaTruc>;
  return res.data;
}

/* ================= Tổng quan, Khách hàng CRM, Đánh giá & Khuyến mãi ================= */

export async function getTongQuanVanHanh(): Promise<TongQuanVanHanh> {
  const res = (await api.get("/le-tan/tong-quan")) as unknown as ApiResponse<TongQuanVanHanh>;
  return res.data;
}

export async function listKhachHangCrm(): Promise<KhachHangCrm[]> {
  const res = (await api.get("/le-tan/khach-hang")) as unknown as ApiResponse<KhachHangCrm[]>;
  return res.data;
}

export async function getLichSuKhachHang(params: { maKH?: number; soDienThoai?: string }): Promise<DatPhongResponse[]> {
  const res = (await api.get("/le-tan/khach-hang/lich-su", { params })) as unknown as ApiResponse<DatPhongResponse[]>;
  return res.data;
}

export async function getDanhGiaQuanLy(): Promise<TongQuanDanhGia> {
  const res = (await api.get("/le-tan/danh-gia")) as unknown as ApiResponse<TongQuanDanhGia>;
  return res.data;
}

export async function phanHoiDanhGia(maDG: number, phanHoi: string): Promise<DanhGiaChiTiet> {
  const res = (await api.put(`/le-tan/danh-gia/${maDG}/phan-hoi`, { phanHoi })) as unknown as ApiResponse<DanhGiaChiTiet>;
  return res.data;
}

export async function listKhuyenMaiActive(): Promise<KhuyenMai[]> {
  const res = (await api.get("/le-tan/khuyen-mai/active")) as unknown as ApiResponse<KhuyenMai[]>;
  return res.data;
}

export async function kiemTraMaKhuyenMai(code: string, tongTien: number): Promise<ApDungKhuyenMaiResponse> {
  const res = (await api.get("/le-tan/khuyen-mai/kiem-tra", {
    params: { code, tongTien },
  })) as unknown as ApiResponse<ApDungKhuyenMaiResponse>;
  return res.data;
}
