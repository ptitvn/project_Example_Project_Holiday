import api from "./client";
import type {
  ApiResponse,
  ChangePasswordRequest,
  CreateNhanVienRequest,
  HoaDon,
  KhuyenMai,
  KhuyenMaiRequest,
  NhanVien,
  RevenueGrowth,
  RevenueStats,
  UpdateNhanVienRequest,
} from "../types/auth";

export async function listNhanVien(): Promise<NhanVien[]> {
  const res = (await api.get("/admin/nhan-vien")) as unknown as ApiResponse<NhanVien[]>;
  return res.data;
}

export async function createNhanVien(payload: CreateNhanVienRequest): Promise<NhanVien> {
  const res = (await api.post("/admin/nhan-vien", payload)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

export async function updateNhanVien(maNV: number, payload: UpdateNhanVienRequest): Promise<NhanVien> {
  const res = (await api.put(`/admin/nhan-vien/${maNV}`, payload)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

export async function lockNhanVien(maNV: number): Promise<NhanVien> {
  const res = (await api.put(`/admin/nhan-vien/${maNV}/khoa`)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

export async function unlockNhanVien(maNV: number): Promise<NhanVien> {
  const res = (await api.put(`/admin/nhan-vien/${maNV}/mo-khoa`)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

export async function deleteNhanVien(maNV: number): Promise<void> {
  await api.delete(`/admin/nhan-vien/${maNV}`);
}

export async function changePassword(payload: ChangePasswordRequest): Promise<void> {
  await api.post("/auth/doi-mat-khau", payload);
}

export async function listHoaDon(tuNgay: string, denNgay: string): Promise<HoaDon[]> {
  const res = (await api.get("/admin/hoa-don", { params: { tuNgay, denNgay } })) as unknown as ApiResponse<HoaDon[]>;
  return res.data;
}

export async function getRevenueStats(tuNgay: string, denNgay: string): Promise<RevenueStats> {
  const res = (await api.get("/admin/revenue-stats", { params: { tuNgay, denNgay } })) as unknown as ApiResponse<RevenueStats>;
  return res.data;
}

export async function getRevenueGrowth(): Promise<RevenueGrowth> {
  const res = (await api.get("/admin/revenue-growth")) as unknown as ApiResponse<RevenueGrowth>;
  return res.data;
}

/* ================= Quản lý Mã khuyến mãi (Admin) ================= */

export async function listKhuyenMaiAdmin(): Promise<KhuyenMai[]> {
  const res = (await api.get("/admin/khuyen-mai")) as unknown as ApiResponse<KhuyenMai[]>;
  return res.data;
}

export async function createKhuyenMai(payload: KhuyenMaiRequest): Promise<KhuyenMai> {
  const res = (await api.post("/admin/khuyen-mai", payload)) as unknown as ApiResponse<KhuyenMai>;
  return res.data;
}

export async function updateKhuyenMai(maKM: number, payload: KhuyenMaiRequest): Promise<KhuyenMai> {
  const res = (await api.put(`/admin/khuyen-mai/${maKM}`, payload)) as unknown as ApiResponse<KhuyenMai>;
  return res.data;
}

export async function toggleKhuyenMai(maKM: number): Promise<KhuyenMai> {
  const res = (await api.put(`/admin/khuyen-mai/${maKM}/toggle`)) as unknown as ApiResponse<KhuyenMai>;
  return res.data;
}

export async function deleteKhuyenMai(maKM: number): Promise<void> {
  await api.delete(`/admin/khuyen-mai/${maKM}`);
}
