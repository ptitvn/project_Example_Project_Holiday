import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { listDonCuaToi, huyDonCuaToi } from "../../api/khachHangApi";
import { ApiClientError } from "../../api/client";
import type { DatPhongResponse, TrangThaiDatPhong } from "../../types/auth";
import { Loader2, AlertCircle, CalendarClock } from "lucide-react";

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

export default function DonCuaToiPage() {
  const [items, setItems] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [huyingId, setHuyingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listDonCuaToi());
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách đơn.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleHuy(dat: DatPhongResponse) {
    if (!confirm(`Huỷ đơn đặt phòng ${dat.phong.soPhong}?`)) return;
    setHuyingId(dat.maDatPhong);
    try {
      await huyDonCuaToi(dat.maDatPhong);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể huỷ đơn này.");
    } finally {
      setHuyingId(null);
    }
  }

  return (
    <DashboardLayout title="Đơn của tôi">
      <div className="max-w-5xl mx-auto px-6 py-16 space-y-10">
        <div>
          <h2 className="text-4xl font-serif text-navy mb-2">Đơn đặt phòng của tôi</h2>
          <p className="text-gray-500 font-light">Theo dõi trạng thái và huỷ đơn khi cần (chỉ huỷ được khi chưa nhận phòng).</p>
        </div>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6 text-gray-300">
            <Loader2 className="animate-spin" size={40} strokeWidth={1} />
          </div>
        ) : items.length === 0 ? (
          <div className="py-24 text-center text-gray-300 font-serif italic text-lg">
            Bạn chưa có đơn đặt phòng nào.
          </div>
        ) : (
          <div className="space-y-5">
            {items.map((dat) => (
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
                      {formatNgayGio(dat.ngayGioNhanDuKien)} → {formatNgayGio(dat.ngayGioTraDuKien)}
                      <span className="mx-2 text-gray-300">·</span>
                      {dat.hinhThucThue === "THEO_GIO" ? "Theo giờ" : "Theo ngày"}
                    </p>
                    <p className="text-sm font-bold text-navy mt-1">{formatTien(dat.tamTinh)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full ${STATUS_CONFIG[dat.trangThai].cls}`}>
                    {STATUS_CONFIG[dat.trangThai].label}
                  </span>
                  {HUY_DUOC.includes(dat.trangThai) && (
                    <button
                      onClick={() => handleHuy(dat)}
                      disabled={huyingId === dat.maDatPhong}
                      className="px-5 py-2.5 border border-danger/30 text-danger text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-danger hover:text-white transition-all"
                    >
                      {huyingId === dat.maDatPhong ? "Đang huỷ..." : "Huỷ đơn"}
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
