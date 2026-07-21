import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import type { Role } from "../types/auth";

interface RequireRoleProps {
  /** 1 role cu the, hoac mang nhieu role duoc phep (vd trang doi mat khau: ca 3 role). */
  role: Role | Role[];
  children: ReactNode;
}

/**
 * Bao ve route theo Role. Neu chua dang nhap hoac sai Role -> dieu huong ve /login.
 */
export default function RequireRole({ role, children }: RequireRoleProps) {
  const { session } = useAuth();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const allowed = Array.isArray(role) ? role.includes(session.role) : session.role === role;
  if (!allowed) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
