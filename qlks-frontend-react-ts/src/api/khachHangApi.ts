import api from "./client";
import type { ApiResponse, DanhGia, DanhGiaRequest, DatPhongOnlineRequest, DatPhongResponse } from "../types/auth";

/** Khach hang dat phong online. */
export async function datPhongOnline(payload: DatPhongOnlineRequest): Promise<DatPhongResponse> {
  const res = (await api.post("/khach-hang/dat-phong", payload)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

/** Khach hang xem danh sach don dat phong cua chinh minh. */
export async function listDonCuaToi(): Promise<DatPhongResponse[]> {
  const res = (await api.get("/khach-hang/dat-phong")) as unknown as ApiResponse<DatPhongResponse[]>;
  return res.data;
}

/** Khach hang huy don (chi khi chua nhan phong). */
export async function huyDonCuaToi(maDatPhong: number): Promise<void> {
  await api.put(`/khach-hang/dat-phong/${maDatPhong}/huy`);
}

/** Khach hang gui danh gia cho 1 don dat phong da check-out. */
export async function guiDanhGia(payload: DanhGiaRequest): Promise<DanhGia> {
  const { maDatPhong, soSao, noiDung } = payload;
  const res = (await api.post(
    `/khach-hang/danh-gia/${maDatPhong}`,
    { soSao, nhanXet: noiDung }
  )) as unknown as ApiResponse<DanhGia>;
  return res.data;
}

/** Danh sach ma dat phong ma khach hang dang nhap da danh gia roi (de loc khoi form danh gia). */
export async function listMaDatPhongDaDanhGia(): Promise<number[]> {
  const res = (await api.get("/khach-hang/danh-gia/da-danh-gia")) as unknown as ApiResponse<number[]>;
  return res.data;
}
