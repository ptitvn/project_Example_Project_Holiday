import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/authApi";
import { ApiClientError } from "../api/client";
import { useAuth, homePathForRole } from "../auth/AuthContext";
import { IconCrown } from "../components/Icons";
import { Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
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
          backgroundImage: `url('https://images.unsplash.com/photo-1758413352731-d6f9ce3b59d9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTAwNDR8MHwxfHNlYXJjaHwxfHxMdXh1cnklMjBob3RlbCUyMGxvYmJ5JTIwYXQlMjBuaWdodCUyMHdpdGglMjB3YXJtJTIwYW1iaWVudCUyMGxpZ2h0aW5nJTIwYW5kJTIwbWFyYmxlJTIwZmxvb3JzfGVufDB8fHx8MTc4MzkxNDA4OHww&ixlib=rb-4.1.0&q=85')`,
          animationDuration: '30s',
        }}
      />
      
      {/* Dark Overlay with Gradient */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-navy/90 via-navy/70 to-navy/90 backdrop-blur-[2px]" />

      {/* Luxury Motifs */}
      <div className="absolute inset-0 z-10 opacity-10 pointer-events-none diagonal-stripes" />
      
      {/* Floating Decorative Elements */}
      <div className="absolute top-1/4 -left-20 w-64 h-64 border border-gold/20 rounded-full z-10 hidden lg:block animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 border border-gold/10 rounded-full z-10 hidden lg:block animate-pulse" style={{ animationDelay: '1s' }} />

      {/* Main Content */}
      <main className="relative z-20 w-full max-w-lg">
        <div className="glass-card p-8 md:p-12 backdrop-blur-3xl border-white/10 shadow-2xl overflow-hidden group">
          {/* Top Accent Bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold to-transparent opacity-50" />
          
          <div className="flex flex-col items-center mb-10 text-center animate-in fade-in slide-in-from-top-4 duration-1000">
            <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-gold/30 relative">
              <IconCrown className="text-gold animate-bounce" style={{ animationDuration: '3s' }} size={40} />
              <div className="absolute inset-0 rounded-full border border-gold/20 scale-125 animate-ping opacity-20" />
            </div>
            
            <h1 className="text-4xl font-serif text-white tracking-widest mb-1">
              ROYAL <span className="text-gold">HOTEL</span>
            </h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-8 bg-gold/40" />
              <p className="text-gold font-medium text-[10px] uppercase tracking-[0.3em]">Management Suite</p>
              <div className="h-px w-8 bg-gold/40" />
            </div>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-both">
            <div className="text-center mb-8">
              <h2 className="text-2xl text-white font-serif mb-2">Đăng nhập hệ thống</h2>
              <p className="text-cream/50 text-sm font-light italic">Vui lòng sử dụng tài khoản định danh để tiếp tục</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-danger/10 border border-danger/20 rounded-sm flex items-start gap-3 text-danger/90 animate-in fade-in zoom-in-95">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="relative group/field">
                <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1 transition-colors group-focus-within/field:text-gold">
                  Định danh người dùng
                </label>
                <input
                  type="text"
                  placeholder="Email hoặc Tên đăng nhập"
                  className="w-full bg-transparent border-b border-white/20 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-gold transition-all duration-500"
                  value={tenDangNhap}
                  onChange={(e) => setTenDangNhap(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
              
              <div className="relative group/field">
                <label className="block text-[10px] font-bold text-gold/80 uppercase tracking-widest mb-1 transition-colors group-focus-within/field:text-gold">
                  Mật mã bảo mật
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full bg-transparent border-b border-white/20 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-gold transition-all duration-500"
                  value={matKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full overflow-hidden bg-navy-light text-white font-bold py-4 rounded-sm transition-all hover:shadow-[0_0_20px_rgba(195,157,103,0.3)] disabled:opacity-70 flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-[10px] border border-gold/20"
                >
                  <div className="absolute inset-0 bg-gold translate-x-[-101%] group-hover:translate-x-0 transition-transform duration-500 z-0" />
                  <span className="relative z-10 group-hover:text-navy transition-colors duration-500 flex items-center gap-3">
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Xác thực...
                      </>
                    ) : (
                      "Truy cập hệ thống"
                    )}
                  </span>
                </button>
              </div>
            </form>

            <footer className="mt-12 text-center space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-white/5" />
                <span className="text-[9px] text-white/20 uppercase tracking-widest">Hoặc</span>
                <div className="h-px flex-1 bg-white/5" />
              </div>
              
              <p className="text-cream/40 text-[11px] font-light">
                Chưa có tài khoản khách hàng?{" "}
                <Link to="/register" className="text-gold hover:text-white transition-colors underline underline-offset-4 decoration-gold/30">
                  Đăng ký thành viên
                </Link>
              </p>
              
              <div className="pt-4 flex flex-col items-center">
                <div className="w-8 h-px bg-gold/20 mb-4" />
                <p className="text-[9px] text-white/20 max-w-[280px] leading-relaxed italic">
                  Liên hệ Quản trị viên để được cấp quyền truy cập nội bộ hoặc khôi phục mật khẩu.
                </p>
              </div>
            </footer>
          </div>
        </div>
        
        {/* Footnote */}
        <p className="mt-8 text-center text-[10px] text-white/30 uppercase tracking-[0.4em] font-light">
          Heritage Boutique & Spa © {new Date().getFullYear()}
        </p>
      </main>
    </div>
  );
}
