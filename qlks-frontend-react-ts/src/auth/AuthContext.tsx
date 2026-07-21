import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Role, Session, LoginResponseData } from "../types/auth";

interface AuthContextValue {
  session: Session | null;
  saveSession: (data: LoginResponseData) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    const token = localStorage.getItem("qlks_token");
    const role = localStorage.getItem("qlks_role") as Role | null;
    const username = localStorage.getItem("qlks_username");
    if (token && role && username) {
      return { token, role, username };
    }
    return null;
  });

  const saveSession = useCallback((data: LoginResponseData) => {
    localStorage.setItem("qlks_token", data.token);
    localStorage.setItem("qlks_role", data.vaiTro);
    localStorage.setItem("qlks_username", data.tenDangNhap);
    setSession({ token: data.token, role: data.vaiTro, username: data.tenDangNhap });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("qlks_token");
    localStorage.removeItem("qlks_role");
    localStorage.removeItem("qlks_username");
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider value={{ session, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phai dung ben trong AuthProvider");
  return ctx;
}

/** Duong dan trang chu tuong ung theo Role, dung cho dieu huong sau dang nhap. */
export function homePathForRole(role: Role): string {
  switch (role) {
    case "KHACHHANG": return "/khach-hang";
    case "LETAN": return "/le-tan";
    case "ADMIN": return "/admin";
    default: return "/login";
  }
}
