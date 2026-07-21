import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import RealTimeClock from "../../components/RealTimeClock";
import { listNhanVien, getRevenueGrowth } from "../../api/adminApi";
import { listPhong } from "../../api/phongApi";
import type { RevenueGrowth } from "../../types/auth";
import { 
  Users, 
  Hotel, 
  TrendingUp, 
  ChevronRight, 
  ArrowUpRight, 
  Calendar,
  Settings,
  Bell,
  Sparkles
} from "lucide-react";

interface HomeCard {
  icon: React.ReactNode;
  title: string;
  desc: string;
  to?: string;
  status?: string;
  isNew?: boolean;
}

const CARDS: HomeCard[] = [
  {
    icon: <Users className="text-gold" size={24} />,
    title: "Quản lý nhân sự",
    desc: "Cấp tài khoản, phân quyền và điều phối đội ngũ vận hành hệ thống khách sạn.",
    to: "/admin/nhan-vien",
    status: "Hoạt động"
  },
  {
    icon: <Hotel className="text-gold" size={24} />,
    title: "Cấu hình lưu trú",
    desc: "Thiết lập hạng phòng cao cấp, bảng giá linh hoạt và sơ đồ mã số phòng thực tế.",
    to: "/admin/phong",
    status: "Hoạt động"
  },
  {
    icon: <Settings className="text-gold" size={24} />,
    title: "Danh mục dịch vụ",
    desc: "Quản lý hệ thống Spa, Nhà hàng và các tiện ích nội khu đặc quyền Royal Service.",
    to: "/admin/dich-vu",
    status: "Hoạt động"
  },
  {
    icon: <TrendingUp className="text-gold" size={24} />,
    title: "Trung tâm báo cáo",
    desc: "Phân tích tăng trưởng doanh thu, tỷ lệ lấp đầy và các chỉ số kinh doanh then chốt.",
    status: "Hoạt động",
    to: "/admin/bao-cao-doanh-thu"
  },
];

interface DashboardStats {
  soNhanSu: number;
  tongSoPhong: number;
  congSuatPhong: number;
}

const THU_LABELS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
function nhanThuTrongTuan(ngayIso: string): string {
  return THU_LABELS[new Date(ngayIso + "T00:00:00").getDay()];
}

export default function AdminHome() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [growth, setGrowth] = useState<RevenueGrowth | null>(null);
  const [loadingGrowth, setLoadingGrowth] = useState(true);

  useEffect(() => {
    async function loadStats() {
      setLoadingStats(true);
      try {
        const [nhanViens, phongs] = await Promise.all([listNhanVien(), listPhong()]);
        const tongSoPhong = phongs.length;
        const soPhongDangO = phongs.filter((p) => p.trangThai === "DANG_O").length;
        const congSuatPhong = tongSoPhong > 0 ? Math.round((soPhongDangO / tongSoPhong) * 100) : 0;

        setStats({
          soNhanSu: nhanViens.length,
          tongSoPhong,
          congSuatPhong,
        });
      } catch {
        setStats({ soNhanSu: 0, tongSoPhong: 0, congSuatPhong: 0 });
      } finally {
        setLoadingStats(false);
      }
    }
    async function loadGrowth() {
      setLoadingGrowth(true);
      try {
        setGrowth(await getRevenueGrowth());
      } catch {
        setGrowth(null);
      } finally {
        setLoadingGrowth(false);
      }
    }
    loadStats();
    loadGrowth();
  }, []);

  const maxDoanhThu = Math.max(1, ...(growth?.danhSachNgay.map((d) => d.doanhThu) ?? [1]));
  const formatTrieu = (val: number) => `${(val / 1_000_000).toFixed(1)}M`;

  return (
    <DashboardLayout title="Tổng quan Quản trị">
      <div className="space-y-12 pb-20">
        {/* Welcome Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-gold mb-3 uppercase tracking-[0.4em] text-[10px] font-bold">
              <Sparkles size={16} />
              <span>Real-time Operations Intelligence</span>
            </div>
            <h3 className="text-5xl font-serif text-navy leading-tight mb-4">Chào mừng trở lại, <br />Quản trị viên Hệ thống</h3>
            <p className="text-gray-400 font-light text-lg italic leading-relaxed">
              "Sự tinh tế nằm ở cách chúng ta vận hành. Chúc quý quản lý có một ngày làm việc hiệu quả."
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="px-6 py-3 bg-white border border-gray-100 rounded-sm shadow-sm flex items-center gap-3">
                <Calendar size={16} className="text-gold" />
                <span className="text-[10px] font-bold text-navy uppercase tracking-widest whitespace-nowrap">
                   <RealTimeClock />
                </span>
             </div>
             <button className="p-3 bg-navy text-white rounded-sm hover:bg-gold hover:text-navy transition-all duration-500 shadow-xl shadow-navy/10">
                <Settings size={20} />
             </button>
          </div>
        </header>

        {/* Proportional Stats Cluster */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatWidget 
            label="Quy mô Nhân sự" 
            value={stats?.soNhanSu ?? 0} 
            unit="Thành viên" 
            loading={loadingStats} 
            color="text-navy"
            bg="bg-navy/5"
            icon={<Users size={28} />}
          />
          <StatWidget 
            label="Hệ thống Phòng" 
            value={stats?.tongSoPhong ?? 0} 
            unit="Căn hộ cao cấp" 
            loading={loadingStats} 
            color="text-gold"
            bg="bg-gold/5"
            icon={<Hotel size={28} />}
          />
          <StatWidget 
            label="Công suất hiện tại" 
            value={`${stats?.congSuatPhong ?? 0}%`} 
            unit="Tỷ lệ lấp đầy" 
            loading={loadingStats} 
            color="text-success"
            bg="bg-success/5"
            icon={<TrendingUp size={28} />}
          />
        </div>

        {/* Management Board */}
        <section className="space-y-10">
          <div className="flex items-center gap-6">
            <h4 className="text-2xl font-serif text-navy whitespace-nowrap">Trung tâm Điều hành</h4>
            <div className="h-px flex-1 bg-gradient-to-r from-gray-100 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {CARDS.map((c) => (
              <ManagementCard key={c.title} {...c} />
            ))}
          </div>
        </section>

        {/* System Insights & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 bg-white rounded-sm border border-gray-100 shadow-sm p-10 flex flex-col justify-between overflow-hidden relative group">
             <div className="absolute top-0 right-0 w-80 h-80 bg-gold/5 rounded-full -mr-40 -mt-40 transition-transform group-hover:scale-125 duration-1000" />
             <div className="relative z-10">
               <div className="flex items-center justify-between mb-10">
                 <h5 className="text-3xl font-serif text-navy">Tăng trưởng Doanh thu</h5>
                 {!loadingGrowth && growth && (
                   <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${growth.phanTramTangTruong >= 0 ? 'bg-success/10 border-success/20' : 'bg-danger/10 border-danger/20'}`}>
                     <TrendingUp size={12} className={growth.phanTramTangTruong >= 0 ? 'text-success' : 'text-danger rotate-180'} />
                     <span className={`text-[9px] font-bold uppercase tracking-widest ${growth.phanTramTangTruong >= 0 ? 'text-success' : 'text-danger'}`}>
                       {growth.phanTramTangTruong >= 0 ? '+' : ''}{growth.phanTramTangTruong}% so với tuần trước
                     </span>
                   </div>
                 )}
               </div>
               
               <div className="h-64 flex items-end gap-3 px-2 mb-10">
                 {loadingGrowth ? (
                   <div className="flex-1 h-full flex items-center justify-center text-gray-300 text-xs font-serif italic">Đang tải dữ liệu...</div>
                 ) : (growth?.danhSachNgay ?? []).map((d, i) => {
                   const h = Math.round((d.doanhThu / maxDoanhThu) * 100);
                   return (
                     <div key={d.ngay} className="flex-1 h-full bg-navy/5 rounded-t-sm relative group/bar cursor-pointer transition-all duration-500 overflow-hidden">
                        <div 
                          className={`absolute inset-x-0 bottom-0 bg-gold transition-all duration-1000 ease-out group-hover/bar:bg-navy`} 
                          style={{ height: `${h}%`, transitionDelay: `${i * 100}ms` }} 
                        />
                        {/* Tooltip on hover */}
                        <div className="absolute top-2 inset-x-0 text-center opacity-0 group-hover/bar:opacity-100 transition-opacity">
                           <span className="text-[8px] font-bold text-white bg-navy px-1.5 py-0.5 rounded-sm">
                             {formatTrieu(d.doanhThu)}
                           </span>
                        </div>
                     </div>
                   );
                 })}
               </div>
               
               <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] border-t border-gray-50 pt-8">
                 {(growth?.danhSachNgay ?? []).map((d) => (
                   <span key={d.ngay}>{nhanThuTrongTuan(d.ngay)}</span>
                 ))}
               </div>
             </div>
          </div>

          <div className="bg-navy text-white rounded-sm p-10 flex flex-col justify-between relative overflow-hidden group shadow-2xl shadow-navy/30">
             <div className="absolute inset-0 opacity-10 diagonal-stripes pointer-events-none transition-opacity group-hover:opacity-15 duration-1000" />
             <div className="relative z-10 h-full flex flex-col">
               <div className="flex items-center justify-between mb-10">
                 <h5 className="text-2xl font-serif text-gold">Nhật ký Hệ thống</h5>
                 <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative">
                   <Bell size={18} className="text-gold animate-pulse" />
                   <div className="absolute top-0 right-0 w-2 h-2 bg-danger rounded-full ring-2 ring-navy" />
                 </div>
               </div>
               
               <div className="space-y-8 flex-1">
                 <NotificationItem text="Có 02 yêu cầu cấp quyền nhân sự mới cần được phê duyệt" time="5 phút trước" />
                 <NotificationItem text="Báo cáo hiệu suất tháng 06 đã sẵn sàng để truy xuất" time="1 giờ trước" />
                 <NotificationItem text="Lịch bảo trì định kỳ cụm máy chủ dự kiến bắt đầu lúc 02:00" time="4 giờ trước" />
                 <NotificationItem text="Hoàn tất đồng bộ 120 đơn đặt phòng từ hệ thống Booking.com" time="12 giờ trước" />
               </div>

               <button className="relative z-10 mt-12 w-full py-5 border border-gold/20 rounded-sm text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-gold hover:text-navy hover:border-gold transition-all duration-500 active:scale-95">
                  Truy cập nhật ký đầy đủ
               </button>
             </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatWidget({ label, value, unit, loading, color, bg, icon }: any) {
  return (
    <div className="bg-white p-10 rounded-sm border border-gray-100 shadow-sm flex flex-col gap-10 group hover:shadow-2xl transition-all duration-700 relative overflow-hidden border-b-4 border-b-transparent hover:border-b-gold/50">
      <div className="flex items-center justify-between">
        <div className={`w-16 h-16 rounded-full ${bg} ${color} flex items-center justify-center transition-all duration-700 group-hover:scale-110 group-hover:rotate-12 border border-current/5`}>
          {icon}
        </div>
        <div className="flex flex-col items-end gap-1">
           <ArrowUpRight size={20} className="text-gray-100 group-hover:text-gold transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
           <div className="h-1 w-8 bg-gray-50 rounded-full group-hover:w-12 transition-all duration-700" />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em]">{label}</p>
        <div className="flex items-baseline gap-3">
          <h5 className={`text-5xl font-serif font-bold ${color} tracking-tighter`}>
            {loading ? <span className="animate-pulse opacity-10">---</span> : value}
          </h5>
          <span className="text-[10px] font-medium text-gray-300 italic tracking-widest uppercase">{unit}</span>
        </div>
      </div>
    </div>
  );
}

function ManagementCard({ icon, title, desc, to, status, isNew }: HomeCard) {
  const content = (
    <div className={`h-full p-10 bg-white border border-gray-100 rounded-sm shadow-sm transition-all duration-700 hover:shadow-2xl hover:-translate-y-2 flex flex-col group ${!to ? 'opacity-60 pointer-events-none' : 'cursor-pointer'}`}>
      <div className="w-14 h-14 rounded-full bg-gold/5 border border-gold/10 flex items-center justify-center mb-10 group-hover:bg-navy group-hover:border-navy transition-all duration-700">
        <span className="group-hover:text-gold transition-colors duration-700">{icon}</span>
      </div>
      <h5 className="text-2xl font-serif text-navy mb-6 group-hover:text-gold transition-colors duration-500">{title}</h5>
      <p className="text-sm text-gray-400 font-light leading-relaxed mb-12 flex-1 italic">
        "{desc}"
      </p>
      
      <div className="flex items-center justify-between border-t border-gray-50 pt-8">
        {isNew ? (
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-warning rounded-full animate-ping" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-warning">Upcoming</span>
          </div>
        ) : (
          <span className="text-[9px] font-bold uppercase tracking-widest px-4 py-1.5 bg-success/10 text-success border border-success/20 rounded-full">{status}</span>
        )}
        {to && (
          <div className="flex items-center gap-2 text-gold group-hover:gap-4 transition-all duration-500">
            <span className="text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Khám phá</span>
            <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
          </div>
        )}
      </div>
    </div>
  );

  return to ? <Link to={to} className="no-underline block h-full">{content}</Link> : <div className="h-full">{content}</div>;
}

function NotificationItem({ text, time }: { text: string, time: string }) {
  return (
    <div className="flex flex-col gap-2 group/item cursor-pointer border-l-2 border-transparent hover:border-gold pl-4 transition-all duration-500">
       <p className="text-sm font-light text-white/70 group-hover/item:text-white transition-colors leading-relaxed">{text}</p>
       <span className="text-[8px] font-bold text-white/20 uppercase tracking-[0.2em]">{time}</span>
    </div>
  );
}