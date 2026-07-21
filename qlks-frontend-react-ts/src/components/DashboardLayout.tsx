import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  IconDashboard,
  IconUser,
  IconRoom,
  IconLogout,
  IconServices,
} from "./Icons";
import { CalendarPlus, ClipboardCheck, LayoutPanelLeft, BarChart3 } from "lucide-react";
import AppNavbar from "./AppNavbar";

interface DashboardLayoutProps {
  title: string;
  children: ReactNode;
}

export const ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  LETAN: "Lễ tân",
  KHACHHANG: "Khách hàng",
};

export default function DashboardLayout({ title, children }: DashboardLayoutProps) {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (!session) {
    return <>{children}</>;
  }

  const { role, username } = session;

  // Khách hàng sử dụng Giao diện Portal nằm ngang truyền thống
  if (role === "KHACHHANG") {
    return (
      <div className="min-h-screen bg-cream selection:bg-gold/30">
        <AppNavbar />
        <main className="animate-in fade-in duration-700">
          {children}
        </main>
      </div>
    );
  }

  // Admin và Lễ tân sử dụng Sidebar Dashboard chuyên nghiệp
  const currentPath = location.pathname;

  const menuItems =
    role === "ADMIN"
      ? [
          {
            label: "Bảng điều khiển",
            to: "/admin",
            icon: <IconDashboard />,
            active: currentPath === "/admin",
          },
          {
            label: "Quản lý nhân viên",
            to: "/admin/nhan-vien",
            icon: <IconUser />,
            active: currentPath === "/admin/nhan-vien",
          },
          {
            label: "Quản lý phòng",
            to: "/admin/phong",
            icon: <IconRoom />,
            active: currentPath === "/admin/phong",
          },
          {
            label: "Quản lý dịch vụ",
            to: "/admin/dich-vu",
            icon: <IconServices />,
            active: currentPath === "/admin/dich-vu",
          },
          {
            label: "Báo cáo doanh thu",
            to: "/admin/bao-cao-doanh-thu",
            icon: <BarChart3 size={20} />,
            active: currentPath === "/admin/bao-cao-doanh-thu",
          },
        ]
      : [
          {
            label: "Bảng điều khiển",
            to: "/le-tan",
            icon: <IconDashboard />,
            active: currentPath === "/le-tan",
          },
          {
            label: "Sơ đồ phòng",
            to: "/le-tan/so-do-phong",
            icon: <IconRoom />,
            active: currentPath === "/le-tan/so-do-phong",
          },
          {
            label: "Đặt phòng tại quầy",
            to: "/le-tan/dat-phong-tai-quay",
            icon: <CalendarPlus size={20} />,
            active: currentPath === "/le-tan/dat-phong-tai-quay",
          },
          {
            label: "Duyệt đặt phòng",
            to: "/le-tan/duyet-dat-phong",
            icon: <ClipboardCheck size={20} />,
            active: currentPath === "/le-tan/duyet-dat-phong",
          },
          {
            label: "Nghiệp vụ Tiền sảnh",
            to: "/le-tan/nghiep-vu",
            icon: <LayoutPanelLeft size={20} />,
            active: currentPath === "/le-tan/nghiep-vu",
          },
        ];

  const initialChar = username ? username.charAt(0).toUpperCase() : "U";

  return (
    <div className="flex min-h-screen bg-cream selection:bg-gold/30">
      {/* Sidebar */}
      <aside className="w-[280px] bg-navy text-white flex flex-col fixed inset-y-0 left-0 z-50 border-r border-gold/10 overflow-y-auto scrollbar-hidden">
        <div className="p-8">
          <Link to={role === "ADMIN" ? "/admin" : "/le-tan"} className="flex items-center gap-2 mb-10 group">
            <span className="text-2xl font-serif font-bold tracking-tighter transition-all group-hover:tracking-widest">
              ROYAL<span className="text-gold">HOTEL</span>
            </span>
          </Link>
          
          <Link
            to="/ho-so"
            className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-lg mb-8 transition-all hover:bg-white/10 hover:border-gold/30 group/identity"
            title="Xem hồ sơ cá nhân"
          >
            <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center text-navy font-bold shadow-lg shadow-gold/20 shrink-0">
              {initialChar}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-white truncate group-hover/identity:text-gold transition-colors" title={username}>{username}</span>
              <span className="text-[10px] text-gold font-medium uppercase tracking-widest">{ROLE_LABELS[role]}</span>
            </div>
          </Link>

          <nav className="flex-1">
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.to}>
                  <Link 
                    to={item.to}
                    className={`flex items-center gap-3 px-4 py-3 rounded-md font-medium transition-all duration-300 border-l-2 ${
                      item.active 
                        ? "bg-gold/10 text-gold border-gold" 
                        : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span className={`${item.active ? "text-gold" : "text-white/40"}`}>{item.icon}</span>
                    <span className="text-sm">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-auto p-8 pt-0">
          <button 
            className="w-full flex items-center gap-3 px-4 py-3 rounded-md text-white/50 font-medium border border-white/10 transition-all hover:bg-danger/20 hover:text-danger hover:border-danger/30"
            onClick={handleLogout}
          >
            <IconLogout size={18} />
            <span className="text-sm">Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 ml-[280px] flex flex-col min-w-0">
        <header className="h-20 bg-white border-b border-gray-100 px-8 flex items-center justify-between sticky top-0 z-40">
          <h2 className="text-xl font-serif text-navy m-0">{title}</h2>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-gold/10 border border-gold/20 rounded-full text-[10px] text-gold font-bold uppercase tracking-widest">
              {ROLE_LABELS[role]}
            </div>
          </div>
        </header>

        <main className="p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-700">
          {children}
        </main>
      </div>
    </div>
  );
}
