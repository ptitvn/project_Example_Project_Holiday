import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getTongQuanVanHanh } from "../api/leTanApi";
import {
  BarChart3,
  BedDouble,
  Building2,
  CalendarPlus,
  ClipboardCheck,
  Contact2,
  HandPlatter,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareQuote,
  Sparkles,
  TicketPercent,
  UserCog,
  Users,
  X,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import RealTimeClock from "./RealTimeClock";

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export const ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  LETAN: "Lễ tân",
  KHACHHANG: "Khách hàng",
};

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  badge?: number;
}

interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

export default function DashboardLayout({ title, subtitle, children }: DashboardLayoutProps) {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    if (!session || session.role === "KHACHHANG") return;
    let active = true;
    getTongQuanVanHanh()
      .then((res) => {
        if (active) setPendingCount(res.donChoXacNhan);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session, location.pathname]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (!session) {
    return <>{children}</>;
  }

  const { role, username } = session;

  if (role === "KHACHHANG") {
    return (
      <div className="min-h-screen bg-cream flex flex-col">
        <AppNavbar />
        <main className="flex-1 animate-in fade-in">{children}</main>
      </div>
    );
  }

  const currentPath = location.pathname;

  const navGroups: NavGroup[] =
    role === "ADMIN"
      ? [
          {
            groupTitle: "Quản trị & Kinh doanh",
            items: [
              { label: "Tổng quan hệ thống", to: "/admin", icon: <LayoutDashboard size={18} /> },
              { label: "Báo cáo doanh thu", to: "/admin/bao-cao-doanh-thu", icon: <BarChart3 size={18} /> },
              { label: "Phòng & Hạng phòng", to: "/admin/phong", icon: <BedDouble size={18} /> },
              { label: "Dịch vụ đi kèm", to: "/admin/dich-vu", icon: <HandPlatter size={18} /> },
              { label: "Mã khuyến mãi", to: "/admin/khuyen-mai", icon: <TicketPercent size={18} /> },
              { label: "Nhân sự & Phân quyền", to: "/admin/nhan-vien", icon: <Users size={18} /> },
            ],
          },
          {
            groupTitle: "Nghiệp vụ Tiền sảnh",
            items: [
              { label: "Sơ đồ phòng trực quan", to: "/le-tan/so-do-phong", icon: <LayoutGrid size={18} /> },
              { label: "Check-in / Check-out", to: "/le-tan/nghiep-vu", icon: <KeyRound size={18} /> },
              { label: "Duyệt đơn đặt online", to: "/le-tan/duyet-dat-phong", icon: <ClipboardCheck size={18} />, badge: pendingCount },
              { label: "Đặt phòng tại quầy", to: "/le-tan/dat-phong-tai-quay", icon: <CalendarPlus size={18} /> },
              { label: "Khách hàng (CRM)", to: "/le-tan/khach-hang", icon: <Contact2 size={18} /> },
              { label: "Đánh giá & Phản hồi", to: "/le-tan/danh-gia", icon: <MessageSquareQuote size={18} /> },
            ],
          },
        ]
      : [
          {
            groupTitle: "Nghiệp vụ Tiền sảnh",
            items: [
              { label: "Bàn làm việc Lễ tân", to: "/le-tan", icon: <LayoutDashboard size={18} /> },
              { label: "Sơ đồ phòng (Matrix)", to: "/le-tan/so-do-phong", icon: <LayoutGrid size={18} /> },
              { label: "Check-in / Check-out", to: "/le-tan/nghiep-vu", icon: <KeyRound size={18} /> },
              { label: "Duyệt đơn đặt online", to: "/le-tan/duyet-dat-phong", icon: <ClipboardCheck size={18} />, badge: pendingCount },
              { label: "Đặt phòng tại quầy", to: "/le-tan/dat-phong-tai-quay", icon: <CalendarPlus size={18} /> },
            ],
          },
          {
            groupTitle: "Chăm sóc Khách hàng",
            items: [
              { label: "Danh bạ khách hàng", to: "/le-tan/khach-hang", icon: <Contact2 size={18} /> },
              { label: "Đánh giá & Phản hồi", to: "/le-tan/danh-gia", icon: <MessageSquareQuote size={18} /> },
            ],
          },
        ];

  const initialChar = username ? username.charAt(0).toUpperCase() : "U";

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`w-[260px] bg-navy text-white flex flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link
            to={role === "ADMIN" ? "/admin" : "/le-tan"}
            className="flex items-center gap-2.5"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="w-8 h-8 rounded-lg bg-gold/20 border border-gold/40 flex items-center justify-center text-gold">
              <Building2 size={18} />
            </div>
            <div className="leading-none">
              <span className="text-base font-serif font-bold tracking-wide text-white">
                ROYAL <span className="text-gold">HOTEL</span>
              </span>
              <span className="block text-[10px] text-white/50 mt-0.5">Hệ thống Quản lý PMS</span>
            </div>
          </Link>
          <button
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:bg-white/10"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-hidden">
          {navGroups.map((group) => (
            <div key={group.groupTitle}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
                {group.groupTitle}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = currentPath === item.to;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          active
                            ? "bg-gold text-navy font-semibold shadow-sm"
                            : "text-white/75 hover:text-white hover:bg-white/8"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span className={active ? "text-navy" : "text-gold/80"}>{item.icon}</span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                              active ? "bg-navy text-white" : "bg-amber-500 text-navy"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-white/10 space-y-2 shrink-0 bg-navy-light/40">
          <Link
            to="/ho-so"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/8 transition-colors"
            title="Hồ sơ cá nhân & Đổi mật khẩu"
          >
            <div className="w-8 h-8 rounded-full bg-gold text-navy font-bold text-sm flex items-center justify-center shrink-0">
              {initialChar}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{username}</p>
              <p className="text-[11px] text-gold flex items-center gap-1">
                <UserCog size={11} /> {ROLE_LABELS[role]}
              </p>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-white/75 bg-white/5 hover:bg-red-500/20 hover:text-red-200 border border-white/10 transition-colors"
          >
            <LogOut size={14} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-[260px] flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở thanh điều hướng"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-navy truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-lg text-xs font-medium text-slate-600">
              <Sparkles size={13} className="text-gold" />
              <RealTimeClock includeYear={false} />
            </div>
            <span className="px-2.5 py-1 bg-navy/8 text-navy rounded-md text-xs font-semibold">
              {ROLE_LABELS[role]}
            </span>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full flex-1 animate-in fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
