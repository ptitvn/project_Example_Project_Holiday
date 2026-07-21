import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { IconLogout } from "./Icons";

export default function AppNavbar() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <nav className="bg-navy text-white px-8 h-20 flex items-center justify-between sticky top-0 z-50 border-b border-gold/10 shadow-lg shadow-navy/20">
      <Link
        to={session ? (session.role === "KHACHHANG" ? "/khach-hang" : session.role === "LETAN" ? "/le-tan" : "/admin") : "/"}
        className="flex items-center gap-2 group"
      >
        <span className="text-2xl font-serif font-bold tracking-tighter transition-all group-hover:tracking-widest">
          ROYAL<span className="text-gold">HOTEL</span>
        </span>
      </Link>

      <div className="flex items-center gap-6">
        {session && session.role === "KHACHHANG" && (
          <div className="hidden md:flex items-center gap-2">
            <Link
              to="/khach-hang/dat-phong"
              className="px-4 py-2 rounded-md text-xs font-semibold text-white/70 hover:text-gold transition-all"
            >
              Đặt phòng
            </Link>
            <Link
              to="/khach-hang/don-cua-toi"
              className="px-4 py-2 rounded-md text-xs font-semibold text-white/70 hover:text-gold transition-all"
            >
              Đơn của tôi
            </Link>
          </div>
        )}

        {session && (
          <>
            <Link
              to="/ho-so"
              className="hidden md:flex flex-col items-end group/identity px-2 py-1 rounded-md transition-colors hover:bg-white/5"
              title="Xem hồ sơ cá nhân"
            >
              <span className="text-gold font-bold text-[10px] uppercase tracking-widest">Thành viên</span>
              <span className="text-sm font-medium text-white/90 group-hover/identity:text-gold transition-colors">{session.username}</span>
            </Link>

            <div className="h-8 w-px bg-white/10 hidden md:block" />

            <div className="flex items-center gap-3">
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-white/5 border border-white/10 text-xs font-semibold hover:bg-danger/20 hover:text-danger hover:border-danger/30 transition-all"
                onClick={handleLogout}
              >
                <IconLogout size={14} />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
