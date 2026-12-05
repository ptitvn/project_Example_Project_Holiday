import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { ApiClientError } from "../../api/client";
import { getDanhGiaQuanLy, phanHoiDanhGia } from "../../api/leTanApi";
import type { DanhGiaChiTiet, TongQuanDanhGia } from "../../types/auth";
import { CheckCircle2, Loader2, MessageSquareReply, Star } from "lucide-react";

export default function QuanLyDanhGiaPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<TongQuanDanhGia | null>(null);
  const [loading, setLoading] = useState(true);
  const [starFilter, setStarFilter] = useState<number | "ALL" | "UNREPLIED">("ALL");

  const [replyTarget, setReplyTarget] = useState<DanhGiaChiTiet | null>(null);
  const [replyText, setReplyText] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setData(await getDanhGiaQuanLy());
    } catch {
      showToast("Không tải được danh sách đánh giá.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const list = data?.danhSach ?? [];
    if (starFilter === "ALL") return list;
    if (starFilter === "UNREPLIED") return list.filter((d) => !d.phanHoi);
    return list.filter((d) => d.soSao === starFilter);
  }, [data, starFilter]);

  async function handleSaveReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setSaving(true);
    try {
      await phanHoiDanhGia(replyTarget.maDG, replyText.trim());
      showToast("Đã gửi phản hồi chính thức tới khách hàng!");
      setReplyTarget(null);
      setReplyText("");
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Lưu phản hồi thất bại.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="Đánh giá & Phản hồi khách hàng"
      subtitle="Theo dõi mức độ hài lòng sau lưu trú và gửi phản hồi chính thức từ khách sạn"
    >
      <div className="space-y-6">
        {/* Rating Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 card-surface p-6 flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-navy text-gold flex flex-col items-center justify-center shrink-0">
              <span className="text-3xl font-bold leading-none">{data?.diemTrungBinh ?? 0}</span>
              <span className="text-[11px] text-white/70 mt-1">/ 5.0 sao</span>
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={16}
                    className={
                      s <= Math.round(data?.diemTrungBinh ?? 0)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }
                  />
                ))}
              </div>
              <p className="text-base font-bold text-navy">{data?.tongSoDanhGia ?? 0} lượt đánh giá</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Chưa phản hồi: <strong>{(data?.danhSach ?? []).filter((d) => !d.phanHoi).length}</strong>
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 card-surface p-6 space-y-2">
            {[5, 4, 3, 2, 1].map((sao) => {
              const count = data?.phanBoSao?.[String(sao)] ?? 0;
              const total = Math.max(1, data?.tongSoDanhGia ?? 1);
              const pct = Math.round((count / total) * 100);
              return (
                <div key={sao} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-semibold text-slate-700 flex items-center gap-1">
                    {sao} <Star size={12} className="fill-amber-400 text-amber-400" />
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-10 text-right text-slate-500 font-medium">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card-surface p-4 flex flex-wrap gap-2">
          <button
            onClick={() => setStarFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              starFilter === "ALL" ? "bg-navy text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            Tất cả ({data?.tongSoDanhGia ?? 0})
          </button>
          <button
            onClick={() => setStarFilter("UNREPLIED")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              starFilter === "UNREPLIED" ? "bg-navy text-white" : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            Chưa phản hồi ({(data?.danhSach ?? []).filter((d) => !d.phanHoi).length})
          </button>
          {[5, 4, 3, 2, 1].map((s) => (
            <button
              key={s}
              onClick={() => setStarFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                starFilter === s ? "bg-navy text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {s} <Star size={12} className="fill-amber-400 text-amber-400" />
            </button>
          ))}
        </div>

        {/* Reviews List */}
        {loading ? (
          <div className="py-16 flex justify-center text-slate-400">
            <Loader2 className="animate-spin" size={28} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-surface py-16 text-center text-slate-400 text-sm">
            Chưa có đánh giá nào trong mục này.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => (
              <div key={item.maDG} className="card-surface p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy">{item.tenKhach}</span>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                        Phòng {item.soPhong} • {item.tenLoaiPhong}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      Ngày đánh giá: {new Date(item.ngayDanhGia).toLocaleString("vi-VN")}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={15}
                          className={s <= item.soSao ? "fill-amber-400 text-amber-400" : "text-slate-200"}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setReplyTarget(item);
                        setReplyText(item.phanHoi || "");
                      }}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <MessageSquareReply size={14} /> {item.phanHoi ? "Sửa phản hồi" : "Phản hồi"}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {item.nhanXet || "Khách hàng để lại đánh giá sao, không kèm nhận xét chữ."}
                </p>

                {item.phanHoi && (
                  <div className="ml-4 pl-4 border-l-2 border-gold bg-amber-50/40 p-3 rounded-r-xl space-y-1">
                    <span className="text-xs font-bold text-navy flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600" /> Phản hồi từ Ban quản lý Royal Hotel
                    </span>
                    <p className="text-sm text-slate-700">{item.phanHoi}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {replyTarget && (
        <Modal
          title={`Phản hồi đánh giá của ${replyTarget.tenKhach}`}
          subtitle={`Phòng ${replyTarget.soPhong} • ${replyTarget.soSao}/5 sao`}
          onClose={() => setReplyTarget(null)}
        >
          <form onSubmit={handleSaveReply} className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              "{replyTarget.nhanXet || "Không có nhận xét"}"
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Nội dung phản hồi của khách sạn *</label>
              <textarea
                className="input-field min-h-[110px]"
                placeholder="Cảm ơn quý khách đã lưu trú tại Royal Hotel..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2.5">
              <button type="button" onClick={() => setReplyTarget(null)} className="btn-secondary">
                Huỷ
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving && <Loader2 size={15} className="animate-spin" />}
                Lưu phản hồi
              </button>
            </div>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
}
