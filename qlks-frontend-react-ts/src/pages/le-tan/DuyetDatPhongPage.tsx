import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { listAllDatPhong, xacNhanDatPhong, huyDatPhongBoiLeTan } from "../../api/leTanApi";
import { ApiClientError } from "../../api/client";
import type { DatPhongResponse, TrangThaiDatPhong } from "../../types/auth";
import { Loader2, AlertCircle, CheckCircle2, XCircle, ClipboardCheck, CalendarClock } from "lucide-react";

function formatTien(n: number): string {
  return n.toLocaleString("vi-VN") + " đ";
}
function formatNgayGio(iso: string): string {
  return new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

const STATUS_CONFIG: Record<TrangThaiDatPhong, { label: string; cls: string }> = {
  CHO_XAC_NHAN: { label: "Chờ xác nhận", cls: "bg-warning/10 text-warning" },
  DA_XAC_NHAN: { label: "Đã xác nhận", cls: "bg-success/10 text-success" },
  DA_CHECKIN: { label: "Đang lưu trú", cls: "bg-navy/10 text-navy" },
  DA_CHECKOUT: { label: "Đã trả phòng", cls: "bg-gray-100 text-gray-500" },
  DA_HUY: { label: "Đã huỷ", cls: "bg-danger/10 text-danger" },
};

const HUY_DUOC: TrangThaiDatPhong[] = ["CHO_XAC_NHAN", "DA_XAC_NHAN"];

type Loc = "CHO_XAC_NHAN" | "TAT_CA";

export default function DuyetDatPhongPage() {
  const [items, setItems] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loc, setLoc] = useState<Loc>("CHO_XAC_NHAN");
  const [processingId, setProcessingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listAllDatPhong());
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách đơn.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (loc === "TAT_CA") return items;
    return items.filter((d) => d.trangThai === "CHO_XAC_NHAN");
  }, [items, loc]);

  const soChoXacNhan = useMemo(() => items.filter((d) => d.trangThai === "CHO_XAC_NHAN").length, [items]);

  async function handleXacNhan(dat: DatPhongResponse) {
    setProcessingId(dat.maDatPhong);
    try {
      await xacNhanDatPhong(dat.maDatPhong);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể xác nhận đơn này.");
    } finally {
      setProcessingId(null);
    }
  }

  async function handleTuChoi(dat: DatPhongResponse) {
    if (!confirm(`Từ chối/huỷ đơn đặt phòng ${dat.phong.soPhong} của "${dat.tenKhach}"?`)) return;
    setProcessingId(dat.maDatPhong);
    try {
      await huyDatPhongBoiLeTan(dat.maDatPhong);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể từ chối đơn này.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <DashboardLayout title="Duyệt Đặt phòng">
      <div className="space-y-10 pb-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-gold mb-2">
              <ClipboardCheck size={16} />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Booking Approval</span>
            </div>
            <h3 className="text-4xl font-serif text-navy mb-2">Duyệt đơn đặt phòng online</h3>
            <p className="text-gray-500 font-light leading-relaxed">
              Khách đặt online sẽ ở trạng thái "Chờ xác nhận" cho tới khi Lễ tân xác nhận tại đây.
            </p>
          </div>

          <div className="flex gap-2 bg-white p-1.5 rounded-sm border border-gray-100 shadow-sm">
            <button
              onClick={() => setLoc("CHO_XAC_NHAN")}
              className={`px-5 py-2.5 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
                loc === "CHO_XAC_NHAN" ? "bg-navy text-white" : "text-gray-400 hover:text-navy"
              }`}
            >
              Chờ xác nhận
              {soChoXacNhan > 0 && (
                <span className="w-5 h-5 rounded-full bg-warning text-white text-[10px] flex items-center justify-center">
                  {soChoXacNhan}
                </span>
              )}
            </button>
            <button
              onClick={() => setLoc("TAT_CA")}
              className={`px-5 py-2.5 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all ${
                loc === "TAT_CA" ? "bg-navy text-white" : "text-gray-400 hover:text-navy"
              }`}
            >
              Tất cả
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3 animate-in fade-in">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6 text-gray-300">
            <Loader2 className="animate-spin" size={40} strokeWidth={1} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center text-gray-300 font-serif italic text-lg">
            {loc === "CHO_XAC_NHAN" ? "Không có đơn nào đang chờ xác nhận." : "Chưa có đơn đặt phòng nào."}
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((dat) => (
              <div
                key={dat.maDatPhong}
                className="bg-white rounded-sm border border-gray-100 shadow-sm p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-full bg-gold/5 border border-gold/10 flex items-center justify-center shrink-0">
                    <CalendarClock size={20} className="text-gold" />
                  </div>
                  <div>
                    <h5 className="text-xl font-serif text-navy mb-1">
                      Phòng {dat.phong.soPhong} — {dat.phong.loaiPhong.tenLoaiPhong}
                    </h5>
                    <p className="text-sm text-gray-500">
                      Khách: <strong className="text-navy">{dat.tenKhach}</strong>
                      <span className="mx-2 text-gray-300">·</span>
                      {dat.soDienThoaiKhach}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatNgayGio(dat.ngayGioNhanDuKien)} → {formatNgayGio(dat.ngayGioTraDuKien)}
                      <span className="mx-2 text-gray-300">·</span>
                      {dat.hinhThucThue === "THEO_GIO" ? "Theo giờ" : "Theo ngày"}
                    </p>
                    <p className="text-sm font-bold text-navy mt-1">{formatTien(dat.tamTinh)}</p>
                    {dat.ghiChu && <p className="text-xs text-gray-400 italic mt-1">Ghi chú: {dat.ghiChu}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full ${STATUS_CONFIG[dat.trangThai].cls}`}>
                    {STATUS_CONFIG[dat.trangThai].label}
                  </span>

                  {dat.trangThai === "CHO_XAC_NHAN" && (
                    <button
                      onClick={() => handleXacNhan(dat)}
                      disabled={processingId === dat.maDatPhong}
                      className="px-5 py-2.5 bg-navy text-white text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all flex items-center gap-2"
                    >
                      {processingId === dat.maDatPhong ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                      Xác nhận
                    </button>
                  )}
                  {HUY_DUOC.includes(dat.trangThai) && (
                    <button
                      onClick={() => handleTuChoi(dat)}
                      disabled={processingId === dat.maDatPhong}
                      className="px-5 py-2.5 border border-danger/30 text-danger text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-danger hover:text-white transition-all flex items-center gap-2"
                    >
                      <XCircle size={14} />
                      Từ chối
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
