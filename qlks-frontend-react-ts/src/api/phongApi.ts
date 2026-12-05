import api from "./client";
import type {
  ApiResponse,
  DichVu,
  DichVuRequest,
  KhuyenMai,
  LoaiPhong,
  LoaiPhongRequest,
  Phong,
  PhongRequest,
  TimPhongFilters,
  TongQuanDanhGia,
  TrangThaiPhong,
} from "../types/auth";

/* ================= QL12 - Loại phòng ================= */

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

/* ================= QL13 - Phòng (+ tìm kiếm/lọc) ================= */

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

export async function doiTrangThaiPhong(maPhong: number, trangThai: TrangThaiPhong): Promise<Phong> {
  const res = (await api.put(`/admin/phong/${maPhong}/trang-thai`, null, {
    params: { trangThai },
  })) as unknown as ApiResponse<Phong>;
  return res.data;
}

/** Khách hàng tìm phòng công khai có lọc nâng cao (theo ngày giờ, hạng phòng, sức chứa, giá). */
export async function timPhongCongKhai(filters?: TimPhongFilters): Promise<Phong[]> {
  const res = (await api.get("/phong/tim-kiem", { params: filters })) as unknown as ApiResponse<Phong[]>;
  return res.data;
}

export async function listLoaiPhongCongKhai(): Promise<LoaiPhong[]> {
  const res = (await api.get("/phong/loai-phong")) as unknown as ApiResponse<LoaiPhong[]>;
  return res.data;
}

export async function listDichVuCongKhai(): Promise<DichVu[]> {
  const res = (await api.get("/phong/dich-vu")) as unknown as ApiResponse<DichVu[]>;
  return res.data;
}

export async function getDanhGiaCongKhai(): Promise<TongQuanDanhGia> {
  const res = (await api.get("/phong/danh-gia")) as unknown as ApiResponse<TongQuanDanhGia>;
  return res.data;
}

export async function listKhuyenMaiCongKhai(): Promise<KhuyenMai[]> {
  const res = (await api.get("/phong/khuyen-mai")) as unknown as ApiResponse<KhuyenMai[]>;
  return res.data;
}

/* ================= QL14 - Dịch vụ ================= */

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
