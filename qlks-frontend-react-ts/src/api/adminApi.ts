import api from "./client";
import type {
  ApiResponse,
  ChangePasswordRequest,
  CreateNhanVienRequest,
  HoaDon,
  NhanVien,
  RevenueGrowth,
  RevenueStats,
  UpdateNhanVienRequest,
} from "../types/auth";

/** QL16 - Admin xem danh sach Nhan vien. */
export async function listNhanVien(): Promise<NhanVien[]> {
  const res = (await api.get("/admin/nhan-vien")) as unknown as ApiResponse<NhanVien[]>;
  return res.data;
}

/** QL16 - Admin tao tai khoan Nhan vien moi (LETAN/ADMIN). */
export async function createNhanVien(payload: CreateNhanVienRequest): Promise<NhanVien> {
  const res = (await api.post("/admin/nhan-vien", payload)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

/** QL16 - Admin sua ho so Nhan vien (ho ten / sdt / chuc vu). */
export async function updateNhanVien(maNV: number, payload: UpdateNhanVienRequest): Promise<NhanVien> {
  const res = (await api.put(`/admin/nhan-vien/${maNV}`, payload)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

/** QL16 - Khoa tai khoan Nhan vien. */
export async function lockNhanVien(maNV: number): Promise<NhanVien> {
  const res = (await api.put(`/admin/nhan-vien/${maNV}/khoa`)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

/** QL16 - Mo khoa tai khoan Nhan vien. */
export async function unlockNhanVien(maNV: number): Promise<NhanVien> {
  const res = (await api.put(`/admin/nhan-vien/${maNV}/mo-khoa`)) as unknown as ApiResponse<NhanVien>;
  return res.data;
}

/** QL16 - Xoa han Nhan vien. */
export async function deleteNhanVien(maNV: number): Promise<void> {
  await api.delete(`/admin/nhan-vien/${maNV}`);
}

/** Doi mat khau - dung chung cho ca 3 vai tro, endpoint /api/auth/doi-mat-khau. */
export async function changePassword(payload: ChangePasswordRequest): Promise<void> {
  await api.post("/auth/doi-mat-khau", payload);
}

/** Admin xem danh sach hoa don theo khoang thoi gian. */
export async function listHoaDon(tuNgay: string, denNgay: string): Promise<HoaDon[]> {
  const res = (await api.get("/admin/hoa-don", { params: { tuNgay, denNgay } })) as unknown as ApiResponse<HoaDon[]>;
  return res.data;
}

/** Admin xem thong ke doanh thu. */
export async function getRevenueStats(tuNgay: string, denNgay: string): Promise<RevenueStats> {
  const res = (await api.get("/admin/revenue-stats", { params: { tuNgay, denNgay } })) as unknown as ApiResponse<RevenueStats>;
  return res.data;
}

/** Admin xem tang truong doanh thu 7 ngay gan nhat (dung cho Dashboard tong quan). */
export async function getRevenueGrowth(): Promise<RevenueGrowth> {
  const res = (await api.get("/admin/revenue-growth")) as unknown as ApiResponse<RevenueGrowth>;
  return res.data;
}
