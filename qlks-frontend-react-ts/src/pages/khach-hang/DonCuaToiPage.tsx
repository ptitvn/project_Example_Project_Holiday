import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import FolioModal, { formatVND } from "../../components/FolioModal";
import { useToast } from "../../components/Toast";
import { getHoaDonCuaToi, huyDonCuaToi, listDonCuaToi } from "../../api/khachHangApi";
import { ApiClientError } from "../../api/client";
import type { DatPhongResponse, HoaDon, TrangThaiDatPhong } from "../../types/auth";
import { AlertCircle, CalendarClock, Loader2, Receipt, Star, XCircle } from "lucide-react";

const STATUS_BADGE: Record<TrangThaiDatPhong, { label: string; cls: string }> = {
  CHO_XAC_NHAN: { label: "Chờ xác nhận", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  DA_XAC_NHAN: { label: "Đã xác nhận", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  DA_CHECKIN: { label: "Đang lưu trú", cls: "bg-rose-100 text-rose-800 border-rose-200" },
  DA_CHECKOUT: { label: "Đã hoàn tất", cls: "bg-slate-100 text-slate-700 border-slate-200" },
  DA_HUY: { label: "Đã huỷ", cls: "bg-red-50 text-red-600 border-red-200" },
};

const HUY_DUOC: TrangThaiDatPhong[] = ["CHO_XAC_NHAN", "DA_XAC_NHAN"];

export default function DonCuaToiPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "DONE">("ALL");
  const [huyingId, setHuyingId] = useState<number | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<HoaDon | null>(null);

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

  const filtered = useMemo(() => {
    if (filter === "ACTIVE") {
      return items.filter((d) => ["CHO_XAC_NHAN", "DA_XAC_NHAN", "DA_CHECKIN"].includes(d.trangThai));
    }
    if (filter === "DONE") {
      return items.filter((d) => d.trangThai === "DA_CHECKOUT");
    }
    return items;
  }, [items, filter]);

  async function handleHuy(dat: DatPhongResponse) {
    if (!confirm(`Huỷ đơn đặt phòng ${dat.phong.soPhong}?`)) return;
    setHuyingId(dat.maDatPhong);
    try {
      await huyDonCuaToi(dat.maDatPhong);
      showToast(`Đã huỷ đơn đặt phòng P.${dat.phong.soPhong}.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể huỷ đơn này.", "error");
    } finally {
      setHuyingId(null);
    }
  }

  async function handleOpenFolio(maDatPhong: number) {
    try {
      const hd = await getHoaDonCuaToi(maDatPhong);
      setInvoiceModal(hd);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tìm thấy hoá đơn.", "error");
    }
  }

  return (
    <DashboardLayout title="Đơn của tôi">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy">Đơn đặt phòng của tôi</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Theo dõi trạng thái xác nhận, xem hoá đơn sau khi trả phòng hoặc huỷ đơn khi chưa nhận phòng.
            </p>
          </div>
          <Link to="/khach-hang/dat-phong" className="btn-primary self-start sm:self-auto">
            + Đặt thêm phòng
          </Link>
        </div>

        <div className="flex gap-2">
          {[
            { id: "ALL", label: `Tất cả (${items.length})` },
            { id: "ACTIVE", label: "Đang hiệu lực" },
            { id: "DONE", label: "Đã trả phòng" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id as "ALL" | "ACTIVE" | "DONE")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                filter === t.id ? "bg-navy text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {t.label}
            </button>
          ))}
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
            Chưa có đơn đặt phòng nào trong mục này.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((dat) => {
              const badge = STATUS_BADGE[dat.trangThai];
              return (
                <div
                  key={dat.maDatPhong}
                  className="card-surface p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-navy text-gold flex items-center justify-center shrink-0">
                      <CalendarClock size={20} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-navy">
                          Phòng {dat.phong.soPhong} — {dat.phong.loaiPhong.tenLoaiPhong}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Nhận:{" "}
                        <strong>
                          {new Date(dat.ngayGioNhanDuKien).toLocaleString("vi-VN", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </strong>{" "}
                        → Trả:{" "}
                        <strong>
                          {new Date(dat.ngayGioTraDuKien).toLocaleString("vi-VN", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </strong>{" "}
                        • {dat.hinhThucThue === "THEO_GIO" ? "Thuê theo giờ" : "Thuê theo ngày"}
                      </p>
                      <p className="text-sm font-bold text-navy">Tạm tính: {formatVND(dat.tamTinh)}</p>
                      {dat.ghiChu && <p className="text-xs text-slate-400">Ghi chú: {dat.ghiChu}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {HUY_DUOC.includes(dat.trangThai) && (
                      <button
                        onClick={() => handleHuy(dat)}
                        disabled={huyingId === dat.maDatPhong}
                        className="px-3.5 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <XCircle size={14} />
                        {huyingId === dat.maDatPhong ? "Đang huỷ..." : "Huỷ đơn"}
                      </button>
                    )}

                    {dat.trangThai === "DA_CHECKOUT" && (
                      <>
                        <button
                          onClick={() => handleOpenFolio(dat.maDatPhong)}
                          className="btn-secondary py-2 px-3.5 text-xs"
                        >
                          <Receipt size={14} /> Xem hoá đơn
                        </button>
                        <Link
                          to="/khach-hang/danh-gia"
                          className="btn-primary py-2 px-3.5 text-xs"
                        >
                          <Star size={14} /> Đánh giá
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {invoiceModal && (
        <FolioModal invoice={invoiceModal} onClose={() => setInvoiceModal(null)} />
      )}
    </DashboardLayout>
  );
}
