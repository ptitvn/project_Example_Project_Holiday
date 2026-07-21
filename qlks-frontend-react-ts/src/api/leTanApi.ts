import api from "./client";
import type { ApiResponse, DatPhongResponse, DatPhongTaiQuayRequest, GhiChuCaTruc, Phong } from "../types/auth";

/** Dinh dang tra ve tu GET /api/le-tan/phong: da duoc backend nhom san theo tang. */
interface SoDoPhongApiResponse {
  phongTheoTang: Record<string, Phong[]>;
  tongSoPhong: number;
}

/**
 * QL - So do phong truc quan (Room Matrix), danh cho Le tan/Admin.
 * Backend tra ve du lieu da nhom theo tang (object), khong phai mang phang nhu truoc nua.
 * Ham nay gop lai thanh 1 mang phang de cac trang dang dung Phong[] khong phai sua gi them.
 */
export async function listPhongSoDo(): Promise<Phong[]> {
  const res = (await api.get("/le-tan/phong")) as unknown as ApiResponse<SoDoPhongApiResponse>;
  return Object.values(res.data.phongTheoTang).flat();
}

/** Le tan danh dau phong "Dang don" da don xong -> chuyen ve "Trong". */
export async function danhDauPhongDonXong(maPhong: number): Promise<Phong> {
  const res = (await api.put(`/le-tan/phong/${maPhong}/don-xong`)) as unknown as ApiResponse<Phong>;
  return res.data;
}

/** Kiem tra 1 phong con trong trong khoang thoi gian hay khong. */
export async function kiemTraPhongConTrong(maPhong: number, ngayGioNhan: string, ngayGioTra: string): Promise<boolean> {
  const res = (await api.get("/le-tan/dat-phong/kiem-tra-trong", {
    params: { maPhong, ngayGioNhan, ngayGioTra },
  })) as unknown as ApiResponse<boolean>;
  return res.data;
}

/** Le tan xem toan bo don dat phong (online + tai quay), moi nhat truoc. */
export async function listAllDatPhong(): Promise<DatPhongResponse[]> {
  const res = (await api.get("/le-tan/dat-phong")) as unknown as ApiResponse<DatPhongResponse[]>;
  return res.data;
}

/** Le tan dat phong tai quay cho khach vang lai. */
export async function datPhongTaiQuay(payload: DatPhongTaiQuayRequest): Promise<DatPhongResponse> {
  const res = (await api.post("/le-tan/dat-phong", payload)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

/** Le tan/Admin xac nhan 1 don dat online dang "Cho xac nhan". */
export async function xacNhanDatPhong(maDatPhong: number): Promise<DatPhongResponse> {
  const res = (await api.put(`/le-tan/dat-phong/${maDatPhong}/xac-nhan`)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

/** Le tan/Admin tu choi/huy 1 don khi don chua nhan phong. */
export async function huyDatPhongBoiLeTan(maDatPhong: number): Promise<void> {
  await api.put(`/le-tan/dat-phong/${maDatPhong}/huy`);
}

/** Check-in: Khach nhan phong. */
export async function checkInBooking(maDatPhong: number): Promise<DatPhongResponse> {
  const res = (await api.put(`/le-tan/dat-phong/${maDatPhong}/check-in`)) as unknown as ApiResponse<DatPhongResponse>;
  return res.data;
}

/** Check-out: Khach tra phong, tinh toan hoa don tam tinh. */
export async function getCheckOutSummary(maDatPhong: number): Promise<any> {
  const res = (await api.get(`/le-tan/dat-phong/${maDatPhong}/check-out-summary`)) as unknown as ApiResponse<any>;
  return res.data;
}

/** Hoan tat Check-out va tao Hoa don. */
export async function confirmCheckOut(maDatPhong: number, payload: { hinhThucThanhToan: string; giamGia: number }): Promise<any> {
  const res = (await api.post(`/le-tan/dat-phong/${maDatPhong}/confirm-check-out`, payload)) as unknown as ApiResponse<any>;
  return res.data;
}

/** Le tan/Admin xem 10 ghi chu ban giao ca gan nhat. */
export async function listGhiChuCaTruc(): Promise<GhiChuCaTruc[]> {
  const res = (await api.get("/le-tan/ghi-chu")) as unknown as ApiResponse<GhiChuCaTruc[]>;
  return res.data;
}

/** Le tan/Admin them 1 ghi chu ban giao ca moi. */
export async function themGhiChuCaTruc(noiDung: string): Promise<GhiChuCaTruc> {
  const res = (await api.post("/le-tan/ghi-chu", { noiDung })) as unknown as ApiResponse<GhiChuCaTruc>;
  return res.data;
}
