import api from "./client";
import type { ApiResponse, UpdateProfileRequest, UserProfile } from "../types/auth";

/** Ho so ca nhan - dung chung cho ca 3 vai tro, endpoint /api/auth/me (tuong tu /api/auth/doi-mat-khau). */
export async function getMyProfile(): Promise<UserProfile> {
  const res = (await api.get("/auth/me")) as unknown as ApiResponse<UserProfile>;
  return res.data;
}

/** Cap nhat ho so ca nhan (ho ten / email / sdt). */
export async function updateMyProfile(payload: UpdateProfileRequest): Promise<UserProfile> {
  const res = (await api.put("/auth/me", payload)) as unknown as ApiResponse<UserProfile>;
  return res.data;
}
