import AuthShell from "../components/AuthShell";
import { useState, type FormEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { login } from "../api/authApi";
import { ApiClientError } from "../api/client";
import { useAuth, homePathForRole } from "../auth/AuthContext";
import {
  AlertCircle, ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
} from "lucide-react";

export default function LoginPage() {
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login({ tenDangNhap: tenDangNhap.trim(), matKhau });
      saveSession(data);
      const target = data.vaiTro === "KHACHHANG" && typeof state?.booking === "string"
        ? "/khach-hang/dat-phong?" + new URLSearchParams(state.booking).toString()
        : homePathForRole(data.vaiTro);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không thể kết nối tới máy chủ, vui lòng kiểm tra lại Backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      {state?.booking && <p className="rounded-xl bg-amber-50 p-3 text-sm text-navy">Đăng nhập để kiểm tra lại phòng đã chọn và tiếp tục đặt phòng.</p>}
      {error && (
            <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700 text-sm">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="tenDangNhap" className="block text-xs font-semibold text-slate-700">Email / Tên đăng nhập</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="tenDangNhap" name="tenDangNhap"
                  type="text"
                  placeholder="Nhập email hoặc tên đăng nhập"
                  className="input-field pl-10"
                  value={tenDangNhap}
                  onChange={(e) => setTenDangNhap(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="matKhau" className="block text-xs font-semibold text-slate-700">Mật khẩu</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="matKhau" name="matKhau"
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  className="input-field pl-10 pr-10"
                  value={matKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label="Hiện/ẩn mật khẩu"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm mt-2">
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Đang đăng nhập...
                </>
              ) : (
                <>Đăng nhập <ArrowRight size={18}/></>
              )}
            </button>
          </form>
    </AuthShell>
  );
}
