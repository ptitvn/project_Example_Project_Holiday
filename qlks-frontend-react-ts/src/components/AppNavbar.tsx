import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Building2, CalendarCheck, Home, LogOut, Menu, Search, Star, User, X } from "lucide-react";

export default function AppNavbar() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const navLinks = [
    { to: "/khach-hang", label: "Trang chủ", icon: <Home size={16} /> },
    { to: "/khach-hang/dat-phong", label: "Tìm & Đặt phòng", icon: <Search size={16} /> },
    { to: "/khach-hang/don-cua-toi", label: "Đơn của tôi", icon: <CalendarCheck size={16} /> },
    { to: "/khach-hang/danh-gia", label: "Đánh giá dịch vụ", icon: <Star size={16} /> },
  ];

  return (
    <nav className="bg-navy text-white sticky top-0 z-50 border-b border-white/10 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to={session ? (session.role === "KHACHHANG" ? "/khach-hang" : session.role === "LETAN" ? "/le-tan" : "/admin") : "/"}
          className="flex items-center gap-2.5 shrink-0"
        >
          <div className="w-9 h-9 rounded-lg bg-gold/20 border border-gold/40 flex items-center justify-center text-gold">
            <Building2 size={19} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-serif font-bold tracking-wide text-white">
              ROYAL <span className="text-gold">HOTEL</span>
            </span>
            <span className="text-[10px] text-white/60 font-medium">Đặt phòng trực tuyến</span>
          </div>
        </Link>

        {session && session.role === "KHACHHANG" && (
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-gold text-navy font-semibold"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {session && (
            <>
              <Link
                to="/ho-so"
                className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  location.pathname === "/ho-so" ? "bg-white/15 text-gold" : "text-white/85 hover:bg-white/10"
                }`}
                title="Hồ sơ cá nhân & Đổi mật khẩu"
              >
                <div className="w-7 h-7 rounded-full bg-gold/20 border border-gold/40 text-gold flex items-center justify-center font-semibold text-xs">
                  {session.username.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[150px] truncate font-medium">{session.username}</span>
              </Link>

              <button
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-red-500/20 hover:text-red-200 text-xs font-medium text-white/85 transition-colors border border-white/10"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Đăng xuất
              </button>

              <button
                className="md:hidden p-2 rounded-lg hover:bg-white/10 text-white"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Mở menu"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && session && (
        <div className="md:hidden border-t border-white/10 bg-navy-light px-4 py-3 space-y-1">
          {session.role === "KHACHHANG" &&
            navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  location.pathname === item.to ? "bg-gold text-navy font-semibold" : "text-white/85 hover:bg-white/10"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          <Link
            to="/ho-so"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-white/85 hover:bg-white/10"
          >
            <User size={16} /> Hồ sơ cá nhân ({session.username})
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-red-300 hover:bg-red-500/20"
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      )}
    </nav>
  );
}
