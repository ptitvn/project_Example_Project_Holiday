import api from "./client";
import type {
  ApiResponse,
  DichVu,
  DichVuRequest,
  LoaiPhong,
  LoaiPhongRequest,
  Phong,
  PhongRequest,
  TrangThaiPhong,
} from "../types/auth";

/* ================= QL12 - Loai phong ================= */

export async function listLoaiPhong(): Promise<LoaiPhong[]> {
  const res = (await api.get("/admin/loai-phong")) as unknown as ApiResponse<LoaiPhong[]>;
  return res.data;
}

export async function createLoaiPhong(payload: LoaiPhongRequest): Promise<LoaiPhong> {
  const res = (await api.post("/admin/loai-phong", payload)) as unknown as ApiResponse<LoaiPhong>;
  return res.data;
}

export async function updateLoaiPhong(maLoaiPhong: number, payload: LoaiPhongRequest): Promise<LoaiPhong> {
  const res = (await api.put(`/admin/loai-phong/${maLoaiPhong}`, payload)) as unknown as ApiResponse<LoaiPhong>;
  return res.data;
}

export async function deleteLoaiPhong(maLoaiPhong: number): Promise<void> {
  await api.delete(`/admin/loai-phong/${maLoaiPhong}`);
}

/* ================= QL13 - Phong (+ tim kiem/loc) ================= */

export async function listPhong(filters?: { soPhong?: string; trangThai?: TrangThaiPhong }): Promise<Phong[]> {
  const res = (await api.get("/admin/phong", { params: filters })) as unknown as ApiResponse<Phong[]>;
  return res.data;
}

export async function createPhong(payload: PhongRequest): Promise<Phong> {
  const res = (await api.post("/admin/phong", payload)) as unknown as ApiResponse<Phong>;
  return res.data;
}

export async function updatePhong(maPhong: number, payload: PhongRequest): Promise<Phong> {
  const res = (await api.put(`/admin/phong/${maPhong}`, payload)) as unknown as ApiResponse<Phong>;
  return res.data;
}

export async function deletePhong(maPhong: number): Promise<void> {
  await api.delete(`/admin/phong/${maPhong}`);
}

/** Admin doi truc tiep trang thai 1 phong (vd: Dang don -> Trong khi da don xong). */
export async function doiTrangThaiPhong(maPhong: number, trangThai: TrangThaiPhong): Promise<Phong> {
  const res = (await api.put(`/admin/phong/${maPhong}/trang-thai`, null, {
    params: { trangThai },
  })) as unknown as ApiResponse<Phong>;
  return res.data;
}

/** Khach hang tim phong con trong (API cong khai /api/phong/tim-kiem). */
export async function timPhongCongKhai(filters?: { soPhong?: string; trangThai?: TrangThaiPhong }): Promise<Phong[]> {
  const res = (await api.get("/phong/tim-kiem", { params: filters })) as unknown as ApiResponse<Phong[]>;
  return res.data;
}

/* ================= QL14 - Dich vu ================= */

export async function listDichVu(): Promise<DichVu[]> {
  const res = (await api.get("/admin/dich-vu")) as unknown as ApiResponse<DichVu[]>;
  return res.data;
}

export async function createDichVu(payload: DichVuRequest): Promise<DichVu> {
  const res = (await api.post("/admin/dich-vu", payload)) as unknown as ApiResponse<DichVu>;
  return res.data;
}

export async function updateDichVu(maDV: number, payload: DichVuRequest): Promise<DichVu> {
  const res = (await api.put(`/admin/dich-vu/${maDV}`, payload)) as unknown as ApiResponse<DichVu>;
  return res.data;
}

export async function deleteDichVu(maDV: number): Promise<void> {
  await api.delete(`/admin/dich-vu/${maDV}`);
}
