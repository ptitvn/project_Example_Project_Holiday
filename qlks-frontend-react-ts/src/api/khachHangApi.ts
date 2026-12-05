import api from "./client";
import type { ApiResponse, DanhGia, DanhGiaRequest, DatPhongOnlineRequest, DatPhongResponse, HoaDon } from "../types/auth";

export async function datPhongOnline(payload: DatPhongOnlineRequest): Promise<DatPhongResponse> {
  const res = (await api.post("/khach-hang/dat-phong", payload)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

export async function listDonCuaToi(): Promise<DatPhongResponse[]> {
  const res = (await api.get("/khach-hang/dat-phong")) as unknown as ApiResponse<DatPhongResponse[]>;
  return res.data;
}

export async function huyDonCuaToi(maDatPhong: number): Promise<void> {
  await api.put(`/khach-hang/dat-phong/${maDatPhong}/huy`);
}

export async function getHoaDonCuaToi(maDatPhong: number): Promise<HoaDon> {
  const res = (await api.get(`/khach-hang/dat-phong/${maDatPhong}/hoa-don`)) as unknown as ApiResponse<HoaDon>;
  return res.data;
}

export async function guiDanhGia(payload: DanhGiaRequest): Promise<DanhGia> {
  const { maDatPhong, soSao, noiDung } = payload;
  const res = (await api.post(
    `/khach-hang/danh-gia/${maDatPhong}`,
    { soSao, nhanXet: noiDung }
  )) as unknown as ApiResponse<DanhGia>;
  return res.data;
}

export async function listMaDatPhongDaDanhGia(): Promise<number[]> {
  const res = (await api.get("/khach-hang/danh-gia/da-danh-gia")) as unknown as ApiResponse<number[]>;
  return res.data;
}
