import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { listAllDatPhong, xacNhanDatPhong, huyDatPhongBoiLeTan } from "../../api/leTanApi";
import { ApiClientError } from "../../api/client";
import type { DatPhongResponse, TrangThaiDatPhong } from "../../types/auth";
import { Loader2, AlertCircle, CheckCircle2, XCircle, Search, Phone, Calendar } from "lucide-react";

const STATUS_BADGES: Record<TrangThaiDatPhong, { label: string; cls: string }> = {
  CHO_XAC_NHAN: { label: "Chờ xác nhận", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  DA_XAC_NHAN: { label: "Đã xác nhận", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  DA_CHECKIN: { label: "Đang lưu trú", cls: "bg-rose-100 text-rose-800 border-rose-200" },
  DA_CHECKOUT: { label: "Đã trả phòng", cls: "bg-slate-100 text-slate-600 border-slate-200" },
  DA_HUY: { label: "Đã huỷ", cls: "bg-red-50 text-red-600 border-red-200" },
};

const CANCELABLE: TrangThaiDatPhong[] = ["CHO_XAC_NHAN", "DA_XAC_NHAN"];

export default function DuyetDatPhongPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<TrangThaiDatPhong | "ALL">("CHO_XAC_NHAN");
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllDatPhong();
      setItems(data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách đơn.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const pendingCount = useMemo(
    () => items.filter((d) => d.trangThai === "CHO_XAC_NHAN").length,
    [items]
  );

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return items.filter((d) => {
      if (filterStatus !== "ALL" && d.trangThai !== filterStatus) return false;
      if (!kw) return true;
      return (
        d.tenKhach.toLowerCase().includes(kw) ||
        d.soDienThoaiKhach.includes(kw) ||
        d.phong.soPhong.toLowerCase().includes(kw)
      );
    });
  }, [items, filterStatus, search]);

  async function handleXacNhan(dat: DatPhongResponse) {
    setProcessingId(dat.maDatPhong);
    try {
      await xacNhanDatPhong(dat.maDatPhong);
      showToast(`Đã xác nhận đơn phòng P.${dat.phong.soPhong} cho khách ${dat.tenKhach}!`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xác nhận đơn.", "error");
    } finally {
      setProcessingId(null);
    }
  }

  async function handleTuChoi(dat: DatPhongResponse) {
    if (!confirm(`Xác nhận huỷ đơn đặt phòng P.${dat.phong.soPhong} của "${dat.tenKhach}"?`)) return;
    setProcessingId(dat.maDatPhong);
    try {
      await huyDatPhongBoiLeTan(dat.maDatPhong);
      showToast(`Đã huỷ đơn phòng P.${dat.phong.soPhong}.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể huỷ đơn.", "error");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <DashboardLayout
      title="Quản lý & Duyệt đơn đặt phòng"
      subtitle="Xác nhận các đơn khách đặt trực tuyến hoặc tra cứu toàn bộ lịch sử đặt phòng"
    >
      <div className="space-y-6">
        <div className="card-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterStatus("CHO_XAC_NHAN")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                filterStatus === "CHO_XAC_NHAN"
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Chờ xác nhận
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-navy font-bold text-[11px]">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setFilterStatus("DA_XAC_NHAN")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === "DA_XAC_NHAN"
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Đã xác nhận
            </button>
            <button
              onClick={() => setFilterStatus("ALL")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === "ALL"
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Tất cả đơn ({items.length})
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên khách, SĐT, số phòng..."
              className="input-field pl-9 py-2"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2.5">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 flex justify-center text-slate-400">
            <Loader2 className="animate-spin" size={30} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-surface py-16 text-center text-slate-400 text-sm">
            {filterStatus === "CHO_XAC_NHAN"
              ? "Tuyệt vời! Không còn đơn đặt phòng nào đang chờ xác nhận."
              : "Không tìm thấy đơn đặt phòng nào phù hợp."}
          </div>
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Phòng</th>
                    <th className="px-5 py-3.5">Khách hàng</th>
                    <th className="px-5 py-3.5">Lịch nhận — trả</th>
                    <th className="px-5 py-3.5">Tạm tính</th>
                    <th className="px-5 py-3.5">Trạng thái</th>
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((dat) => {
                    const badge = STATUS_BADGES[dat.trangThai];
                    return (
                      <tr key={dat.maDatPhong} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <span className="font-bold text-navy block">Phòng {dat.phong.soPhong}</span>
                          <span className="text-xs text-slate-500">{dat.phong.loaiPhong.tenLoaiPhong}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-semibold text-slate-800 block">{dat.tenKhach}</span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Phone size={11} /> {dat.soDienThoaiKhach}
                          </span>
                          {dat.ghiChu && (
                            <span className="text-xs text-amber-700 block mt-0.5 max-w-xs truncate" title={dat.ghiChu}>
                              Ghi chú: {dat.ghiChu}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600 space-y-0.5">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} className="text-slate-400" />
                            Nhận: <strong>{new Date(dat.ngayGioNhanDuKien).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</strong>
                          </div>
                          <div className="pl-4">
                            Trả: <strong>{new Date(dat.ngayGioTraDuKien).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</strong>
                          </div>
                          <span className="inline-block pl-4 text-[11px] text-slate-400">
                            {dat.hinhThucThue === "THEO_GIO" ? "Thuê theo giờ" : "Thuê theo ngày"}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-bold text-navy">{formatVND(dat.tamTinh)}</td>
                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            {dat.trangThai === "CHO_XAC_NHAN" && (
                              <button
                                onClick={() => handleXacNhan(dat)}
                                disabled={processingId === dat.maDatPhong}
                                className="btn-primary py-1.5 px-3 text-xs bg-emerald-600 hover:bg-emerald-700"
                              >
                                {processingId === dat.maDatPhong ? (
                                  <Loader2 className="animate-spin" size={14} />
                                ) : (
                                  <CheckCircle2 size={14} />
                                )}
                                Duyệt đơn
                              </button>
                            )}
                            {CANCELABLE.includes(dat.trangThai) && (
                              <button
                                onClick={() => handleTuChoi(dat)}
                                disabled={processingId === dat.maDatPhong}
                                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                              >
                                <XCircle size={14} /> Huỷ
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
