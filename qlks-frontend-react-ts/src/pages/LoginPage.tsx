import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/authApi";
import { ApiClientError } from "../api/client";
import { useAuth, homePathForRole } from "../auth/AuthContext";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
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

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login({ tenDangNhap: tenDangNhap.trim(), matKhau });
      saveSession(data);
      navigate(homePathForRole(data.vaiTro), { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không thể kết nối tới máy chủ, vui lòng kiểm tra lại Backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-cream">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:col-span-5 bg-navy text-white p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/90 via-navy/85 to-navy" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold/20 border border-gold/40 flex items-center justify-center text-gold">
            <Building2 size={22} />
          </div>
          <div>
            <span className="text-xl font-serif font-bold tracking-wide text-white">
              ROYAL <span className="text-gold">HOTEL</span>
            </span>
            <span className="block text-xs text-white/60">Property Management System</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6 my-auto">
          <h1 className="text-3xl xl:text-4xl font-serif font-bold text-white leading-snug">
            Quản lý khách sạn trực quan, nhanh chóng & chính xác.
          </h1>
          <p className="text-white/75 text-sm leading-relaxed">
            Hệ thống tích hợp toàn diện cho Khách đặt phòng trực tuyến, Lễ tân điều phối sơ đồ buồng phòng và Quản trị viên giám sát doanh thu thời gian thực.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-white/85">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={17} className="text-gold shrink-0" />
              Sơ đồ phòng trực quan theo tầng, đổi phòng & gọi dịch vụ 1 chạm
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={17} className="text-gold shrink-0" />
              Tự động tính tiền phòng theo giờ/ngày, áp mã khuyến mãi & in hoá đơn
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={17} className="text-gold shrink-0" />
              Báo cáo doanh thu, xuất Excel & quản lý đánh giá khách hàng
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/45">
          © {new Date().getFullYear()} Royal Hotel Management System
        </p>
      </div>

      {/* Right Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-sm p-7 sm:p-9 space-y-6">
          <div className="space-y-1.5">
            <div className="flex lg:hidden items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-navy text-gold flex items-center justify-center">
                <Building2 size={18} />
              </div>
              <span className="text-lg font-serif font-bold text-navy">
                ROYAL <span className="text-gold">HOTEL</span>
              </span>
            </div>
            <h2 className="text-2xl font-bold text-navy">Đăng nhập hệ thống</h2>
            <p className="text-sm text-slate-500">
              Nhập email tài khoản của bạn để vào trang làm việc hoặc đặt phòng.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700 text-sm">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Email / Tên đăng nhập</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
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
              <label className="block text-xs font-semibold text-slate-700">Mật khẩu</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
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
                  tabIndex={-1}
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
                "Đăng nhập"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 pt-4 border-t border-slate-100">
            Bạn là khách hàng mới?{" "}
            <Link to="/register" className="font-semibold text-navy hover:text-gold underline underline-offset-4">
              Đăng ký tài khoản đặt phòng
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
