import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { useToast } from "../../components/Toast";
import { listDonCuaToi, guiDanhGia, listMaDatPhongDaDanhGia } from "../../api/khachHangApi";
import { listKhuyenMaiCongKhai } from "../../api/phongApi";
import { ApiClientError } from "../../api/client";
import type { DatPhongResponse, KhuyenMai } from "../../types/auth";
import { Star, Send, CheckCircle2, Loader2, Calendar, Hotel, ArrowLeft, TicketPercent } from "lucide-react";

const RATING_LABELS: Record<number, string> = {
  1: "Rất chưa hài lòng",
  2: "Cần cải thiện",
  3: "Bình thường",
  4: "Hài lòng",
  5: "Tuyệt vời xuất sắc",
};

export default function DanhGiaDichVuPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [promos, setPromos] = useState<KhuyenMai[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBookingId, setSelectedBookingId] = useState<number | "">("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [data, kms] = await Promise.all([
          listDonCuaToi(),
          listKhuyenMaiCongKhai().catch(() => []),
        ]);
        setPromos(kms);
        const daCheckout = data.filter((b) => b.trangThai === "DA_CHECKOUT");
        let daDanhGiaSet = new Set<number>();
        try {
          const daDanhGiaIds = await listMaDatPhongDaDanhGia();
          daDanhGiaSet = new Set(daDanhGiaIds);
        } catch {
          // ignore
        }
        const unrated = daCheckout.filter((b) => !daDanhGiaSet.has(b.maDatPhong));
        setBookings(unrated);
        if (unrated.length > 0) setSelectedBookingId(unrated[0].maDatPhong);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBookingId) return;

    setSubmitting(true);
    try {
      const maDatPhongDaGui = Number(selectedBookingId);
      await guiDanhGia({
        maDatPhong: maDatPhongDaGui,
        soSao: rating,
        noiDung: comment.trim(),
      });
      setBookings((prev) => prev.filter((b) => b.maDatPhong !== maDatPhongDaGui));
      showToast("Cảm ơn quý khách đã gửi đánh giá!");
      setSuccess(true);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Gửi đánh giá thất bại.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <DashboardLayout title="Đánh giá dịch vụ">
        <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-5">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 size={36} />
          </div>
          <h2 className="text-2xl font-bold text-navy">Cảm ơn quý khách đã đánh giá!</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ý kiến đóng góp của quý khách đã được ghi nhận và hiển thị tới Ban quản lý khách sạn để không ngừng nâng cao chất lượng phục vụ.
          </p>
          {promos.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center justify-center gap-1.5">
                <TicketPercent size={15} /> Mã ưu đãi dành cho lần lưu trú tiếp theo:
              </p>
              <p className="font-mono text-base font-bold text-navy">{promos[0].maCode}</p>
              <p>{promos[0].tenChuongTrinh}</p>
            </div>
          )}
          <div className="pt-2">
            <Link to="/khach-hang" className="btn-primary px-6">
              <ArrowLeft size={16} /> Về trang chủ
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Đánh giá dịch vụ">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy">Đánh giá chuyến lưu trú</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Chia sẻ cảm nhận thực tế về các đơn đặt phòng đã hoàn tất thủ tục trả phòng (Check-out).
          </p>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center text-slate-400">
            <Loader2 className="animate-spin" size={30} />
          </div>
        ) : bookings.length === 0 ? (
          <div className="card-surface p-12 text-center space-y-4">
            <Hotel size={44} className="mx-auto text-slate-300" />
            <div className="space-y-1">
              <p className="text-base font-semibold text-navy">
                Bạn hiện chưa có chuyến lưu trú mới nào cần đánh giá.
              </p>
              <p className="text-xs text-slate-500">
                Các đơn sau khi Check-out sẽ tự động xuất hiện tại đây để bạn đánh giá.
              </p>
            </div>
            <Link to="/khach-hang/dat-phong" className="btn-primary px-6">
              Tìm & Đặt phòng ngay
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card-surface p-6 sm:p-8 space-y-6">
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                1. Chọn chuyến lưu trú đã hoàn tất
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bookings.map((b) => {
                  const active = selectedBookingId === b.maDatPhong;
                  return (
                    <div
                      key={b.maDatPhong}
                      onClick={() => setSelectedBookingId(b.maDatPhong)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        active
                          ? "border-navy bg-navy/5"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-sm text-navy">
                          Phòng {b.phong.soPhong} — {b.phong.loaiPhong.tenLoaiPhong}
                        </strong>
                        {active && <CheckCircle2 size={17} className="text-emerald-600" />}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Calendar size={12} /> Ngày đặt:{" "}
                        {new Date(b.ngayTao).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                2. Mức độ hài lòng của bạn
              </label>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1 transition-transform hover:scale-110"
                      aria-label={`${s} sao`}
                    >
                      <Star
                        size={34}
                        className={
                          s <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200 hover:text-amber-200"
                        }
                      />
                    </button>
                  ))}
                </div>
                <span className="text-sm font-semibold text-navy">{RATING_LABELS[rating]}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                3. Nhận xét chi tiết *
              </label>
              <textarea
                className="input-field min-h-[120px]"
                placeholder="Phòng ốc sạch sẽ, nhân viên nhiệt tình, vị trí thuận tiện..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!selectedBookingId || submitting}
                className="btn-primary px-8 py-3"
              >
                {submitting ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                Gửi đánh giá
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
