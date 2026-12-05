import axios, { type AxiosError } from "axios";
import type { ApiResponse } from "../types/auth";

// Tu dong lay tu bien moi truong VITE_API_BASE_URL (vd "/api" khi chay qua Nginx Docker)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Tu dong dinh kem JWT token vao moi request (neu da dang nhap)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("qlks_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Loi API da chuan hoa, mang theo ma MSG tu Backend de xu ly rieng (vd MSG06 -> het phien). */
export class ApiClientError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

// Chuan hoa loi tra ve theo dung ApiResponse<T> ben Backend: { success, message, code, data }
// Luu y: interceptor unwrap thang ra response.data (ApiResponse<T>), nen cac ham goi API
// ben duoi khai bao kieu tra ve la Promise<ApiResponse<T>> thay vi AxiosResponse.
api.interceptors.response.use(
  (response) => response.data as unknown as typeof response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const payload = error.response?.data;
    const message = payload?.message || "Đã xảy ra lỗi, vui lòng thử lại.";
    const code = payload?.code || "MSG_SYS";

    if (code === "MSG06" || error.response?.status === 401) {
      // Phien dang nhap het han -> xoa session
      localStorage.removeItem("qlks_token");
      localStorage.removeItem("qlks_role");
      localStorage.removeItem("qlks_username");
    }

    return Promise.reject(new ApiClientError(message, code));
  }
);

export default api;
