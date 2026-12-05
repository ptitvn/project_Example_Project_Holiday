import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { formatVND } from "../../components/FolioModal";
import { listNhanVien, getRevenueGrowth } from "../../api/adminApi";
import { getTongQuanVanHanh } from "../../api/leTanApi";
import type { RevenueGrowth, TongQuanVanHanh } from "../../types/auth";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BedDouble,
  ClipboardCheck,
  DollarSign,
  HandPlatter,
  Loader2,
  Star,
  TicketPercent,
  TrendingUp,
  Users,
} from "lucide-react";

const THU_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
function nhanThu(ngayIso: string): string {
  const d = new Date(ngayIso + "T00:00:00");
  return `${THU_LABELS[d.getDay()]} (${d.getDate()}/${d.getMonth() + 1})`;
}

export default function AdminHome() {
  const [overview, setOverview] = useState<TongQuanVanHanh | null>(null);
  const [staffCount, setStaffCount] = useState<number>(0);
  const [growth, setGrowth] = useState<RevenueGrowth | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getTongQuanVanHanh().catch(() => null),
      listNhanVien().catch(() => []),
      getRevenueGrowth().catch(() => null),
    ])
      .then(([ov, nvs, gr]) => {
        setOverview(ov);
        setStaffCount(nvs.length);
        setGrowth(gr);
      })
      .finally(() => setLoading(false));
  }, []);

  const maxDoanhThu = Math.max(1, ...(growth?.danhSachNgay.map((d) => d.doanhThu) ?? [1]));

  return (
    <DashboardLayout
      title="Tổng quan Quản trị khách sạn"
      subtitle="Giám sát chỉ số kinh doanh, công suất phòng và nhật ký vận hành theo thời gian thực"
    >
      <div className="space-y-6">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricTile
            label="Doanh thu tháng này"
            value={loading ? "..." : formatVND(overview?.doanhThuThangNay ?? 0)}
            sub={`Hôm nay: ${formatVND(overview?.doanhThuHomNay ?? 0)}`}
            icon={<DollarSign size={20} />}
            accent="bg-navy text-gold"
          />
          <MetricTile
            label="Công suất lấp đầy"
            value={loading ? "..." : `${overview?.congSuatPhanTram ?? 0}%`}
            sub={`${overview?.phongDangO ?? 0} đang ở / ${overview?.tongSoPhong ?? 0} phòng`}
            icon={<BedDouble size={20} />}
            accent="bg-emerald-100 text-emerald-700"
          />
          <MetricTile
            label="Đánh giá khách hàng"
            value={loading ? "..." : `${overview?.diemDanhGiaTrungBinh ?? 0} / 5.0`}
            sub={`${overview?.tongSoDanhGia ?? 0} lượt nhận xét thực tế`}
            icon={<Star size={20} />}
            accent="bg-amber-100 text-amber-700"
          />
          <MetricTile
            label="Nhân sự & Đơn chờ"
            value={loading ? "..." : `${staffCount} nhân sự`}
            sub={`${overview?.donChoXacNhan ?? 0} đơn online đang chờ duyệt`}
            icon={<Users size={20} />}
            accent="bg-blue-100 text-blue-700"
          />
        </div>

        {/* Quick Modules Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <QuickModule to="/admin/phong" icon={<BedDouble size={18} />} label="Phòng & Bảng giá" />
          <QuickModule to="/admin/dich-vu" icon={<HandPlatter size={18} />} label="Dịch vụ đi kèm" />
          <QuickModule to="/admin/khuyen-mai" icon={<TicketPercent size={18} />} label="Mã khuyến mãi" />
          <QuickModule to="/admin/nhan-vien" icon={<Users size={18} />} label="Nhân sự" />
          <QuickModule to="/admin/bao-cao-doanh-thu" icon={<BarChart3 size={18} />} label="Báo cáo doanh thu" />
          <QuickModule to="/le-tan/duyet-dat-phong" icon={<ClipboardCheck size={18} />} label="Duyệt đơn online" />
        </div>

        {/* 7-Day Revenue Chart + Live Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Revenue Chart */}
          <div className="lg:col-span-7 card-surface p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-base font-bold text-navy">Biểu đồ doanh thu 7 ngày gần nhất</h2>
                <p className="text-xs text-slate-500">Tổng hợp từ các hoá đơn đã quyết toán</p>
              </div>
              {growth && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    growth.phanTramTangTruong >= 0
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-red-50 text-red-600 border border-red-200"
                  }`}
                >
                  <TrendingUp size={14} className={growth.phanTramTangTruong < 0 ? "rotate-180" : ""} />
                  {growth.phanTramTangTruong >= 0 ? "+" : ""}
                  {growth.phanTramTangTruong}% so với 7 ngày trước
                </span>
              )}
            </div>

            {loading ? (
              <div className="h-56 flex items-center justify-center text-slate-400">
                <Loader2 className="animate-spin" size={26} />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="h-52 flex items-end gap-3 pt-6 px-1">
                  {(growth?.danhSachNgay ?? []).map((d) => {
                    const pct = d.doanhThu > 0 ? Math.max(8, Math.round((d.doanhThu / maxDoanhThu) * 100)) : 3;
                    return (
                      <div key={d.ngay} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5 group">
                        <span className="text-[10px] font-semibold text-slate-600 whitespace-nowrap">
                          {d.doanhThu > 0 ? `${(d.doanhThu / 1000).toLocaleString("vi-VN")}k` : "0"}
                        </span>
                        <div className="w-full flex-1 bg-slate-100 rounded-t-lg flex items-end overflow-hidden">
                          <div
                            className={`w-full rounded-t-lg transition-all duration-500 ${
                              d.doanhThu > 0 ? "bg-navy group-hover:bg-gold" : "bg-slate-200"
                            }`}
                            style={{ height: `${pct}%` }}
                            title={`${d.ngay}: ${formatVND(d.doanhThu)}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-500">
                  {(growth?.danhSachNgay ?? []).map((d) => (
                    <span key={d.ngay} className="flex-1 text-center truncate">
                      {nhanThu(d.ngay)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              <Link
                to="/admin/bao-cao-doanh-thu"
                className="text-xs font-semibold text-navy hover:text-gold inline-flex items-center gap-1"
              >
                Xem báo cáo chi tiết & Xuất Excel <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Real Live Activity Feed */}
          <div className="lg:col-span-5 card-surface p-6 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-navy/8 text-navy flex items-center justify-center">
                  <Activity size={17} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy">Nhật ký hoạt động thực tế</h2>
                  <p className="text-xs text-slate-500">Đặt phòng, Check-in/out & Đánh giá mới nhất</p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="py-14 flex justify-center text-slate-400">
                <Loader2 className="animate-spin" size={24} />
              </div>
            ) : !overview || overview.hoatDongGanDay.length === 0 ? (
              <p className="text-sm text-slate-400 py-12 text-center">
                Chưa có hoạt động giao dịch nào được ghi nhận.
              </p>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[320px] pr-1">
                {overview.hoatDongGanDay.map((ev, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-navy">{ev.tieuDe}</p>
                      <p className="text-xs text-slate-600 truncate mt-0.5">{ev.moTa}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">
                      {ev.thoiGian
                        ? new Date(ev.thoiGian).toLocaleString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function MetricTile({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="card-surface p-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-navy mt-1 truncate">{value}</p>
        <p className="text-xs text-slate-400 mt-1 truncate">{sub}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
        {icon}
      </div>
    </div>
  );
}

function QuickModule({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="card-surface p-3.5 hover:border-navy/30 hover:shadow-xs transition-all flex items-center gap-2.5 text-xs font-semibold text-navy"
    >
      <span className="w-8 h-8 rounded-lg bg-slate-100 text-navy flex items-center justify-center shrink-0">
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
