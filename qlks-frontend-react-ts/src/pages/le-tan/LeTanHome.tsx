import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { useToast } from "../../components/Toast";
import {
  getTongQuanVanHanh,
  listAllDatPhong,
  listGhiChuCaTruc,
  themGhiChuCaTruc,
} from "../../api/leTanApi";
import type { DatPhongResponse, GhiChuCaTruc, TongQuanVanHanh } from "../../types/auth";
import {
  ArrowRight,
  BedDouble,
  CalendarPlus,
  ClipboardCheck,
  ClipboardList,
  Clock,
  KeyRound,
  LayoutGrid,
  Loader2,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";

export default function LeTanHome() {
  const { showToast } = useToast();
  const [overview, setOverview] = useState<TongQuanVanHanh | null>(null);
  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [notes, setNotes] = useState<GhiChuCaTruc[]>([]);
  const [newNoteText, setNewNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [ov, bks, nts] = await Promise.all([
          getTongQuanVanHanh(),
          listAllDatPhong(),
          listGhiChuCaTruc(),
        ]);
        setOverview(ov);
        setBookings(bks);
        setNotes(nts);
      } catch {
        showToast("Không thể tải dữ liệu bàn làm việc.", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [showToast]);

  const upcomingArrivals = useMemo(() => {
    return bookings
      .filter((b) => b.trangThai === "CHO_XAC_NHAN" || b.trangThai === "DA_XAC_NHAN")
      .sort((a, b) => new Date(a.ngayGioNhanDuKien).getTime() - new Date(b.ngayGioNhanDuKien).getTime())
      .slice(0, 6);
  }, [bookings]);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setSavingNote(true);
    try {
      const created = await themGhiChuCaTruc(newNoteText.trim());
      setNotes((prev) => [created, ...prev].slice(0, 10));
      setNewNoteText("");
      showToast("Đã lưu ghi chú bàn giao ca!");
    } catch (err: any) {
      showToast(err?.message || "Thêm ghi chú thất bại.", "error");
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <DashboardLayout
      title="Bàn làm việc Lễ tân"
      subtitle="Điều phối buồng phòng, đón trả khách và bàn giao ca trực"
    >
      <div className="space-y-6">
        {/* Quick KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiBox
            label="Phòng trống sẵn sàng"
            value={overview?.phongTrong ?? 0}
            sub={`Trên tổng ${overview?.tongSoPhong ?? 0} phòng`}
            color="text-emerald-700 bg-emerald-50 border-emerald-200"
            to="/le-tan/so-do-phong"
          />
          <KpiBox
            label="Khách đang lưu trú"
            value={overview?.khachDangLuuTru ?? 0}
            sub={`Công suất ${overview?.congSuatPhanTram ?? 0}%`}
            color="text-rose-700 bg-rose-50 border-rose-200"
            to="/le-tan/nghiep-vu"
          />
          <KpiBox
            label="Đơn chờ xác nhận"
            value={overview?.donChoXacNhan ?? 0}
            sub="Đơn đặt trực tuyến mới"
            color="text-amber-700 bg-amber-50 border-amber-200"
            to="/le-tan/duyet-dat-phong"
          />
          <KpiBox
            label="Sắp trả phòng hôm nay"
            value={overview?.khachSapTraHomNay ?? 0}
            sub="Cần chuẩn bị quyết toán"
            color="text-blue-700 bg-blue-50 border-blue-200"
            to="/le-tan/nghiep-vu"
          />
          <KpiBox
            label="Phòng đang dọn"
            value={overview?.phongDangDon ?? 0}
            sub="Chờ buồng phòng hoàn tất"
            color="text-slate-700 bg-slate-100 border-slate-200"
            to="/le-tan/so-do-phong"
          />
        </div>

        {/* Fast Action Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ActionShortcut
            to="/le-tan/so-do-phong"
            icon={<LayoutGrid size={20} />}
            title="Sơ đồ phòng trực quan"
            desc="Xem phòng theo tầng, dọn phòng & thao tác 1 chạm"
            primary
          />
          <ActionShortcut
            to="/le-tan/dat-phong-tai-quay"
            icon={<CalendarPlus size={20} />}
            title="Đặt phòng tại quầy"
            desc="Tạo đơn & nhận phòng ngay cho khách vãng lai"
          />
          <ActionShortcut
            to="/le-tan/nghiep-vu"
            icon={<KeyRound size={20} />}
            title="Check-in / Check-out"
            desc="Nhận trả phòng, thêm dịch vụ, đổi phòng & in hoá đơn"
          />
          <ActionShortcut
            to="/le-tan/duyet-dat-phong"
            icon={<ClipboardCheck size={20} />}
            title="Duyệt đơn Online"
            desc="Xác nhận hoặc từ chối yêu cầu đặt từ khách hàng"
          />
        </div>

        {/* Two Columns: Upcoming Arrivals + Shift Handover Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Arrivals */}
          <div className="lg:col-span-7 card-surface p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-navy/8 text-navy flex items-center justify-center">
                    <Users size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-navy">Đơn chờ nhận phòng & Duyệt</h2>
                    <p className="text-xs text-slate-500">Các đơn sắp tới cần Lễ tân tiếp nhận xử lý</p>
                  </div>
                </div>
                <Link
                  to="/le-tan/nghiep-vu"
                  className="text-xs font-semibold text-navy hover:text-gold inline-flex items-center gap-1"
                >
                  Tất cả <ArrowRight size={14} />
                </Link>
              </div>

              {loading ? (
                <div className="py-12 flex justify-center text-slate-400">
                  <Loader2 className="animate-spin" size={24} />
                </div>
              ) : upcomingArrivals.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Hiện không có đơn nào đang chờ nhận phòng.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {upcomingArrivals.map((b) => {
                    const isPending = b.trangThai === "CHO_XAC_NHAN";
                    return (
                      <div key={b.maDatPhong} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-navy text-gold font-bold text-xs flex flex-col items-center justify-center shrink-0">
                            <span className="text-[9px] text-white/60 leading-none">P.</span>
                            <span>{b.phong.soPhong}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-navy truncate">{b.tenKhach}</p>
                            <p className="text-xs text-slate-500 truncate">
                              {b.soDienThoaiKhach} • {b.phong.loaiPhong.tenLoaiPhong}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right hidden sm:block">
                            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1 justify-end">
                              <Clock size={12} className="text-slate-400" />
                              {new Date(b.ngayGioNhanDuKien).toLocaleString("vi-VN", {
                                day: "2-digit",
                                month: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            <span
                              className={`inline-block mt-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                isPending
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {isPending ? "Chờ duyệt" : "Sẵn sàng Check-in"}
                            </span>
                          </div>

                          <Link
                            to={isPending ? "/le-tan/duyet-dat-phong" : "/le-tan/nghiep-vu"}
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            {isPending ? "Duyệt" : "Check-in"}
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Shift Handover Notes */}
          <div className="lg:col-span-5 card-surface p-5 sm:p-6 flex flex-col">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gold/15 text-gold-hover flex items-center justify-center">
                <ClipboardList size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy">Sổ bàn giao ca trực</h2>
                <p className="text-xs text-slate-500">Ghi chú nội bộ giữa các ca Lễ tân</p>
              </div>
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2 mb-4">
              <input
                type="text"
                className="input-field flex-1"
                placeholder="Nhập lưu ý bàn giao ca mới..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
              />
              <button
                type="submit"
                disabled={savingNote || !newNoteText.trim()}
                className="btn-primary shrink-0 px-3.5"
              >
                {savingNote ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                Lưu
              </button>
            </form>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 flex-1">
              {loading ? (
                <div className="py-10 flex justify-center text-slate-400">
                  <Loader2 className="animate-spin" size={22} />
                </div>
              ) : notes.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">
                  Chưa có ghi chú bàn giao ca nào.
                </p>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.maGhiChu}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1"
                  >
                    <p className="text-sm text-slate-800 leading-snug">{n.noiDung}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium text-slate-500 flex items-center gap-1">
                        <Sparkles size={11} className="text-gold" /> {n.tenNguoiTao}
                      </span>
                      <span>
                        {new Date(n.ngayTao).toLocaleString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "2-digit",
                          month: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function KpiBox({
  label,
  value,
  sub,
  color,
  to,
}: {
  label: string;
  value: number;
  sub: string;
  color: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="card-surface p-4 hover:border-navy/30 hover:shadow-sm transition-all flex flex-col justify-between gap-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        <span className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold ${color}`}>
          <BedDouble size={14} />
        </span>
      </div>
      <div>
        <p className="text-2xl font-bold text-navy">{value}</p>
        <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
      </div>
    </Link>
  );
}

function ActionShortcut({
  to,
  icon,
  title,
  desc,
  primary,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  primary?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`rounded-xl p-4 border transition-all flex items-start gap-3.5 group ${
        primary
          ? "bg-navy text-white border-navy hover:bg-navy-light shadow-sm"
          : "bg-white text-navy border-slate-200/80 hover:border-navy/30 hover:shadow-sm"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          primary ? "bg-gold text-navy" : "bg-navy/8 text-navy group-hover:bg-gold group-hover:text-white transition-colors"
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className={`text-sm font-bold ${primary ? "text-white" : "text-navy"}`}>{title}</h3>
        <p className={`text-xs mt-0.5 leading-relaxed ${primary ? "text-white/75" : "text-slate-500"}`}>{desc}</p>
      </div>
    </Link>
  );
}
