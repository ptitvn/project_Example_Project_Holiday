import { useState, type FormEvent, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/authApi";
import { ApiClientError } from "../api/client";
import { IconCrown } from "../components/Icons";
import { Loader2, AlertCircle, CheckCircle2, User, Mail, Phone, Lock, CreditCard } from "lucide-react";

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

      setSuccess("Đăng ký thành công! Đang chuyển hướng sang đăng nhập...");
      setForm(initialForm);
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-6 overflow-hidden bg-navy">
      {/* Background Image Layer */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[20000ms] scale-110 motion-safe:animate-pulse"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1776671069224-07c63f7ab279?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTAwNDR8MHwxfHNlYXJjaHwxfHxMdXh1cnklMjBob3RlbCUyMGxvYmJ5JTIwYXQlMjBuaWdodCUyMHdpdGglMjB3YXJtJTIwYW1iaWVudCUyMGxpZ2h0aW5nJTIwYW5kJTIwbWFyYmxlJTIwZmxvb3JzfGVufDB8fHx8MTc4MzkxNDA4OHww&ixlib=rb-4.1.0&q=85')`,
          animationDuration: '40s',
        }}
      />
      
      {/* Dark Overlay */}
      <div className="absolute inset-0 z-0 bg-navy/80 backdrop-blur-[1px]" />

      {/* Luxury Motifs */}
      <div className="absolute inset-0 z-10 opacity-5 pointer-events-none diagonal-stripes" />

      {/* Main Content */}
      <main className="relative z-20 w-full max-w-2xl">
        <div className="glass-card p-8 md:p-12 backdrop-blur-3xl border-white/10 shadow-2xl overflow-hidden group">
          {/* Top Accent Bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold to-transparent opacity-50" />
          
          <div className="flex flex-col items-center mb-12 text-center animate-in fade-in slide-in-from-top-4 duration-1000">
            <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mb-4 ring-1 ring-gold/30">
              <IconCrown className="text-gold" size={32} />
            </div>
            <h1 className="text-3xl font-serif text-white tracking-widest mb-1 uppercase">Gia nhập thành viên</h1>
            <p className="text-gold font-medium text-[10px] uppercase tracking-[0.3em]">Exclusive Benefits Await</p>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200 fill-mode-both">
            {error && (
              <div className="mb-8 p-4 bg-danger/10 border border-danger/20 rounded-sm flex items-start gap-3 text-danger/90">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}
            
            {success && (
              <div className="mb-8 p-4 bg-success/10 border border-success/20 rounded-sm flex items-start gap-3 text-success/90">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span className="text-sm">{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Section: Personal Info */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">Thông tin cá nhân</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="relative group/field">
                  <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1">Họ và tên</label>
                  <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-gold transition-colors py-1">
                    <User size={16} className="text-white/30 group-focus-within/field:text-gold" />
                    <input
                      type="text"
                      placeholder="Nhập tên đầy đủ của quý khách"
                      className="w-full bg-transparent py-2 text-white placeholder:text-white/20 focus:outline-none"
                      value={form.hoTen}
                      onChange={handleChange("hoTen")}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="relative group/field">
                    <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1">Email</label>
                    <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-gold transition-colors py-1">
                      <Mail size={16} className="text-white/30 group-focus-within/field:text-gold" />
                      <input
                        type="email"
                        placeholder="email@example.com"
                        className="w-full bg-transparent py-2 text-white placeholder:text-white/20 focus:outline-none"
                        value={form.email}
                        onChange={handleChange("email")}
                        required
                      />
                    </div>
                  </div>
                  <div className="relative group/field">
                    <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1">Số điện thoại</label>
                    <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-gold transition-colors py-1">
                      <Phone size={16} className="text-white/30 group-focus-within/field:text-gold" />
                      <input
                        type="tel"
                        placeholder="09xx xxx xxx"
                        className="w-full bg-transparent py-2 text-white placeholder:text-white/20 focus:outline-none"
                        value={form.soDienThoai}
                        onChange={handleChange("soDienThoai")}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="relative group/field">
                  <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1">Số CMND / CCCD <span className="text-[8px] italic opacity-50 capitalize font-normal">(Không bắt buộc)</span></label>
                  <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-gold transition-colors py-1">
                    <CreditCard size={16} className="text-white/30 group-focus-within/field:text-gold" />
                    <input
                      type="text"
                      placeholder="Nhập số định danh"
                      className="w-full bg-transparent py-2 text-white placeholder:text-white/20 focus:outline-none"
                      value={form.cmndCccd}
                      onChange={handleChange("cmndCccd")}
                    />
                  </div>
                </div>
              </div>

              {/* Section: Account Security */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">Bảo mật tài khoản</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="relative group/field">
                    <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1">Mật khẩu</label>
                    <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-gold transition-colors py-1">
                      <Lock size={16} className="text-white/30 group-focus-within/field:text-gold" />
                      <input
                        type="password"
                        placeholder="Tối thiểu 6 ký tự"
                        className="w-full bg-transparent py-2 text-white placeholder:text-white/20 focus:outline-none"
                        value={form.matKhau}
                        onChange={handleChange("matKhau")}
                        required
                        minLength={6}
                      />
                    </div>
                  </div>
                  <div className="relative group/field">
                    <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1">Xác nhận</label>
                    <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-gold transition-colors py-1">
                      <Lock size={16} className="text-white/30 group-focus-within/field:text-gold" />
                      <input
                        type="password"
                        placeholder="Nhập lại mật khẩu"
                        className="w-full bg-transparent py-2 text-white placeholder:text-white/20 focus:outline-none"
                        value={form.xacNhanMatKhau}
                        onChange={handleChange("xacNhanMatKhau")}
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full overflow-hidden bg-navy-light text-white font-bold py-5 rounded-sm transition-all hover:shadow-[0_0_30px_rgba(195,157,103,0.2)] disabled:opacity-70 flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-[10px] border border-gold/20"
                >
                  <div className="absolute inset-0 bg-gold translate-x-[-101%] group-hover:translate-x-0 transition-transform duration-500 z-0" />
                  <span className="relative z-10 group-hover:text-navy transition-colors duration-500 flex items-center gap-3">
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Đang tạo hồ sơ...
                      </>
                    ) : (
                      "Hoàn tất đăng ký thành viên"
                    )}
                  </span>
                </button>
              </div>
            </form>

            <footer className="mt-12 text-center">
              <p className="text-cream/40 text-[11px] font-light">
                Quý khách đã có tài khoản?{" "}
                <Link to="/login" className="text-gold hover:text-white font-bold transition-colors underline underline-offset-4 decoration-gold/30">
                  Đăng nhập ngay
                </Link>
              </p>
            </footer>
          </div>
        </div>
        
        <p className="mt-8 text-center text-[10px] text-white/30 uppercase tracking-[0.4em] font-light">
          Legacy Boutique & Royal Spa Services
        </p>
      </main>
    </div>
  );
}
