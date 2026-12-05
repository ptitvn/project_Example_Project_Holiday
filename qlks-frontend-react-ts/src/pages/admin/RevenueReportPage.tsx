import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import FolioModal, { formatVND, printFolioWindow } from "../../components/FolioModal";
import { useToast } from "../../components/Toast";
import { listHoaDon, getRevenueStats } from "../../api/adminApi";
import type { HoaDon, RevenueStats } from "../../types/auth";
import {
  Banknote,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  FileText,
  Loader2,
  Printer,
  Receipt,
  Search,
} from "lucide-react";

function isoDateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function RevenueReportPage() {
  const { showToast } = useToast();
  const [tuNgay, setTuNgay] = useState(() => isoDateOffset(-30));
  const [denNgay, setDenNgay] = useState(() => isoDateOffset(0));

  const [invoices, setInvoices] = useState<HoaDon[]>([]);
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<HoaDon | null>(null);

  async function loadData(from = tuNgay, to = denNgay) {
    setLoading(true);
    try {
      const [invData, statsData] = await Promise.all([
        listHoaDon(from, to),
        getRevenueStats(from, to),
      ]);
      setInvoices(invData);
      setStats(statsData);
    } catch {
      showToast("Không tải được dữ liệu báo cáo doanh thu.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(tuNgay, denNgay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tuNgay, denNgay]);

  function applyPreset(days: number) {
    setTuNgay(isoDateOffset(-days));
    setDenNgay(isoDateOffset(0));
  }

  const filteredInvoices = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    if (!kw) return invoices;
    return invoices.filter(
      (inv) =>
        inv.tenKhach.toLowerCase().includes(kw) ||
        inv.soPhong.toLowerCase().includes(kw) ||
        inv.maHoaDon.toString().includes(kw)
    );
  }, [invoices, searchTerm]);

  const avgInvoice = useMemo(() => {
    if (!stats || stats.soHoaDon === 0) return 0;
    return Math.round(stats.tongDoanhThu / stats.soHoaDon);
  }, [stats]);

  function handleExportCsv() {
    if (filteredInvoices.length === 0) {
      showToast("Không có dữ liệu hoá đơn để xuất file.", "info");
      return;
    }
    const headers = [
      "Mã Hoá Đơn",
      "Khách Hàng",
      "Phòng",
      "Ngày Lập",
      "Tiền Phòng",
      "Tiền Dịch Vụ",
      "Thuế VAT",
      "Giảm Giá",
      "Tổng Thanh Toán",
      "Phương Thức",
    ];
    const rows = filteredInvoices.map((inv) => [
      `RH-${inv.maHoaDon.toString().padStart(6, "0")}`,
      `"${inv.tenKhach.replace(/"/g, '""')}"`,
      inv.soPhong,
      `"${new Date(inv.ngayTao).toLocaleString("vi-VN")}"`,
      inv.tongTienPhong,
      inv.tongTienDichVu,
      inv.thueVAT,
      inv.giamGia,
      inv.tongThanhToan,
      inv.hinhThucThanhToan,
    ]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BaoCao_DoanhThu_${tuNgay}_${denNgay}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Đã tải xuống file báo cáo Excel (.csv)!");
  }

  return (
    <DashboardLayout
      title="Báo cáo Doanh thu & Hoá đơn"
      subtitle="Thống kê chi tiết doanh thu lưu trú, dịch vụ và xuất bảng kê Excel"
    >
      <div className="space-y-6">
        {/* Date Filter Bar + Export */}
        <div className="card-surface p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => applyPreset(0)} className="btn-secondary py-1.5 px-3 text-xs">
              Hôm nay
            </button>
            <button onClick={() => applyPreset(7)} className="btn-secondary py-1.5 px-3 text-xs">
              7 ngày qua
            </button>
            <button onClick={() => applyPreset(30)} className="btn-secondary py-1.5 px-3 text-xs">
              30 ngày qua
            </button>
            <button onClick={() => applyPreset(365)} className="btn-secondary py-1.5 px-3 text-xs">
              1 năm
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Từ:</span>
              <input
                type="date"
                className="input-field py-1.5 w-auto"
                value={tuNgay}
                onChange={(e) => setTuNgay(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Đến:</span>
              <input
                type="date"
                className="input-field py-1.5 w-auto"
                value={denNgay}
                onChange={(e) => setDenNgay(e.target.value)}
              />
            </div>
            <button onClick={handleExportCsv} className="btn-primary py-2 px-4 text-xs">
              <Download size={15} /> Xuất Excel (.csv)
            </button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl bg-navy text-white p-5 flex items-start justify-between">
            <div>
              <span className="text-xs text-white/70 font-medium">Tổng doanh thu thực thu</span>
              <p className="text-2xl font-bold text-gold mt-1">
                {loading ? "..." : formatVND(stats?.tongDoanhThu ?? 0)}
              </p>
              <span className="text-xs text-white/60 mt-1 block">{stats?.soHoaDon ?? 0} hoá đơn hoàn tất</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 text-gold flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>

          <div className="card-surface p-5">
            <span className="text-xs text-slate-500 font-semibold">Doanh thu tiền phòng</span>
            <p className="text-2xl font-bold text-navy mt-1">
              {loading ? "..." : formatVND(stats?.doanhThuPhong ?? 0)}
            </p>
          </div>

          <div className="card-surface p-5">
            <span className="text-xs text-slate-500 font-semibold">Doanh thu dịch vụ</span>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {loading ? "..." : formatVND(stats?.doanhThuDichVu ?? 0)}
            </p>
          </div>

          <div className="card-surface p-5">
            <span className="text-xs text-slate-500 font-semibold"> Trung bình / Hoá đơn</span>
            <p className="text-2xl font-bold text-blue-700 mt-1">
              {loading ? "..." : formatVND(avgInvoice)}
            </p>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="card-surface overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Receipt size={18} className="text-navy" />
              <h3 className="text-base font-bold text-navy">
                Danh sách Hoá đơn ({filteredInvoices.length})
              </h3>
            </div>
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm khách hàng, phòng, mã hoá đơn..."
                className="input-field pl-9 py-2 text-xs"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Mã Hoá đơn</th>
                  <th className="px-5 py-3.5">Khách hàng / Phòng</th>
                  <th className="px-5 py-3.5">Ngày thanh toán</th>
                  <th className="px-5 py-3.5">Phương thức</th>
                  <th className="px-5 py-3.5 text-right">Tổng thanh toán</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-400">
                      <Loader2 className="animate-spin inline-block mr-2" size={22} />
                      Đang tải sổ hoá đơn...
                    </td>
                  </tr>
                ) : filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-400 text-sm">
                      Không có hoá đơn nào trong khoảng thời gian đã chọn.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.maHoaDon} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-navy">
                        #RH-{inv.maHoaDon.toString().padStart(6, "0")}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800 block">{inv.tenKhach}</span>
                        <span className="text-xs text-slate-500">Phòng {inv.soPhong}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {new Date(inv.ngayTao).toLocaleString("vi-VN", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="px-5 py-3.5">
                        <PaymentBadge method={inv.hinhThucThanhToan} />
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-navy">
                        {formatVND(inv.tongThanhToan)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="btn-secondary py-1.5 px-2.5 text-xs"
                            title="Xem chi tiết"
                          >
                            <Eye size={14} /> Chi tiết
                          </button>
                          <button
                            onClick={() => printFolioWindow(inv)}
                            className="btn-secondary py-1.5 px-2.5 text-xs"
                            title="In hoá đơn"
                          >
                            <Printer size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedInvoice && (
        <FolioModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}
    </DashboardLayout>
  );
}

function PaymentBadge({ method }: { method: string }) {
  const configs: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
    TIEN_MAT: {
      label: "Tiền mặt",
      icon: <Banknote size={12} />,
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    CHUYEN_KHOAN: {
      label: "Chuyển khoản",
      icon: <FileText size={12} />,
      cls: "bg-blue-50 text-blue-700 border-blue-200",
    },
    THE: {
      label: "Thẻ",
      icon: <CreditCard size={12} />,
      cls: "bg-purple-50 text-purple-700 border-purple-200",
    },
  };
  const c = configs[method] || configs.TIEN_MAT;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${c.cls}`}>
      {c.icon} {c.label}
    </span>
  );
}
