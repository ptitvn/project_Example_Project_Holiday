import api from "./client";
import type { ApiResponse, LoginRequest, LoginResponseData, RegisterRequest } from "../types/auth";

/** QL02 - Dang nhap. Tra ve du lieu token/role de luu vao session. */
export async function login(payload: LoginRequest): Promise<LoginResponseData> {
  // Interceptor da unwrap response.data ra thanh ApiResponse<T>, nen "as unknown as" o day
  // chi de khop lai kieu du lieu that su nhan duoc luc runtime.
  const res = (await api.post("/auth/login", payload)) as unknown as ApiResponse<LoginResponseData>;
  return res.data;
}

/** QL01 - Dang ky tai khoan Khach hang. */
export async function register(payload: RegisterRequest): Promise<void> {
  await api.post("/auth/register", payload);
}
