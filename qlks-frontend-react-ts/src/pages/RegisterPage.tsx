import { useState, type FormEvent, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/authApi";
import { ApiClientError } from "../api/client";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";

interface RegisterFormState {
  hoTen: string;
  email: string;
  soDienThoai: string;
  matKhau: string;
  xacNhanMatKhau: string;
  cmndCccd: string;
}

const initialForm: RegisterFormState = {
  hoTen: "",
  email: "",
  soDienThoai: "",
  matKhau: "",
  xacNhanMatKhau: "",
  cmndCccd: "",
};

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterFormState>(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(field: keyof RegisterFormState) {
    return (e: ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.matKhau !== form.xacNhanMatKhau) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      await register({
        hoTen: form.hoTen.trim(),
        email: form.email.trim(),
        soDienThoai: form.soDienThoai.trim(),
        matKhau: form.matKhau,
        xacNhanMatKhau: form.xacNhanMatKhau,
        cmndCccd: form.cmndCccd.trim() || null,
      });

      setSuccess("Đăng ký thành công! Đang chuyển sang trang đăng nhập...");
      setForm(initialForm);
      setTimeout(() => navigate("/login", { replace: true }), 1100);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl bg-white border border-slate-200/90 rounded-2xl shadow-sm p-6 sm:p-9 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-navy text-gold flex items-center justify-center">
              <Building2 size={18} />
            </div>
            <span className="text-lg font-serif font-bold text-navy">
              ROYAL <span className="text-gold">HOTEL</span>
            </span>
          </div>
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy">
            <ArrowLeft size={14} /> Quay lại đăng nhập
          </Link>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-navy">Đăng ký tài khoản khách hàng</h1>
          <p className="text-sm text-slate-500">
            Tạo tài khoản miễn phí để đặt phòng trực tuyến, theo dõi đơn và nhận ưu đãi thành viên.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700 text-sm">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-emerald-700 text-sm">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Họ và tên *</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Nguyễn Văn A"
                className="input-field pl-10"
                value={form.hoTen}
                onChange={handleChange("hoTen")}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Email đăng nhập *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  placeholder="khachhang@email.com"
                  className="input-field pl-10"
                  value={form.email}
                  onChange={handleChange("email")}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Số điện thoại *</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  placeholder="0912345678"
                  className="input-field pl-10"
                  value={form.soDienThoai}
                  onChange={handleChange("soDienThoai")}
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Số CCCD / CMND <span className="font-normal text-slate-400">(không bắt buộc)</span>
            </label>
            <div className="relative">
              <CreditCard size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="012345678901"
                className="input-field pl-10"
                value={form.cmndCccd}
                onChange={handleChange("cmndCccd")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Mật khẩu *</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Ít nhất 6 ký tự"
                  className="input-field pl-10"
                  value={form.matKhau}
                  onChange={handleChange("matKhau")}
                  required
                  minLength={6}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Nhập lại mật khẩu *</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Xác nhận mật khẩu"
                  className="input-field pl-10"
                  value={form.xacNhanMatKhau}
                  onChange={handleChange("xacNhanMatKhau")}
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm mt-2">
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Đang tạo tài khoản...
              </>
            ) : (
              "Hoàn tất đăng ký"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
