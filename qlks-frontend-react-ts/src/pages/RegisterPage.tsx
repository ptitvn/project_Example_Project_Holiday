import AuthShell from "../components/AuthShell";
import { useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { register } from "../api/authApi";
import { ApiClientError } from "../api/client";
import {
  AlertCircle, ArrowRight,
  CheckCircle2, Eye, EyeOff,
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
  const [show, setShow] = useState(false);
  const [form, setForm] = useState<RegisterFormState>(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();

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
      setTimeout(() => navigate("/login", { replace: true, state }), 1100);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell register>
      {error && (
          <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700 text-sm">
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

        <form onSubmit={handleSubmit} className="rw-signup">
          <div className="space-y-1.5">
            <label htmlFor="hoTen" className="block text-xs font-semibold text-slate-700">Họ và tên *</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input id="hoTen" name="hoTen" autoComplete="name"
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
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700">Email đăng nhập *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="email" name="email" autoComplete="email"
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
              <label htmlFor="soDienThoai" className="block text-xs font-semibold text-slate-700">Số điện thoại *</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="soDienThoai" name="soDienThoai" autoComplete="tel"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="matKhau" className="block text-xs font-semibold text-slate-700">Mật khẩu *</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="matKhau" name="matKhau" autoComplete="new-password"
                  type={show ? "text" : "password"}
                  placeholder="Ít nhất 6 ký tự"
                  className="input-field pl-10 pr-10"
                  value={form.matKhau}
                  onChange={handleChange("matKhau")}
                  required
                  minLength={6}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500"
                  aria-label={show ? "Ẩn cả hai mật khẩu" : "Hiện cả hai mật khẩu"} onClick={() => setShow(!show)}>
                  {show ? <EyeOff size={17}/> : <Eye size={17}/>}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="xacNhanMatKhau" className="block text-xs font-semibold text-slate-700">Nhập lại mật khẩu *</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="xacNhanMatKhau" name="xacNhanMatKhau" autoComplete="new-password"
                  type={show ? "text" : "password"}
                  placeholder="Xác nhận mật khẩu"
                  className="input-field pl-10"
                  value={form.xacNhanMatKhau}
                  onChange={handleChange("xacNhanMatKhau")}
                  required
                />
              </div>
            </div>
          </div>

          <details>
            <summary>Thêm CCCD / CMND (không bắt buộc)</summary>
          <div className="space-y-1.5">
            <label htmlFor="cmndCccd" className="block text-xs font-semibold text-slate-700">
              Số CCCD / CMND
            </label>
            <div className="relative">
              <CreditCard size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input id="cmndCccd" name="cmndCccd" autoComplete="off"
                type="text"
                placeholder="012345678901"
                className="input-field pl-10"
                value={form.cmndCccd}
                onChange={handleChange("cmndCccd")}
              />
            </div>
          </div>

          </details>
          <button type="submit" disabled={loading || !!success} className="btn-primary w-full py-3 text-sm mt-2">
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Đang tạo tài khoản...
              </>
            ) : (
              <>Tạo tài khoản <ArrowRight size={18}/></>
            )}
          </button>
        </form>
    </AuthShell>
  );
}
