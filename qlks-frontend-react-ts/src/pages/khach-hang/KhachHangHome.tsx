import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { formatVND } from "../../components/FolioModal";
import {
  getDanhGiaCongKhai,
  listDichVuCongKhai,
  listKhuyenMaiCongKhai,
  listLoaiPhongCongKhai,
} from "../../api/phongApi";
import type { DichVu, KhuyenMai, LoaiPhong, TongQuanDanhGia } from "../../types/auth";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  CheckCircle2,
  HandPlatter,
  Search,
  Star,
  TicketPercent,
  Users,
} from "lucide-react";

function localDateTimeOffset(days: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

export default function KhachHangHome() {
  const navigate = useNavigate();

  const [ngayNhan, setNgayNhan] = useState(() => localDateTimeOffset(0, Math.min(22, new Date().getHours() + 2)));
  const [ngayTra, setNgayTra] = useState(() => localDateTimeOffset(1, 12));
  const [soNguoi, setSoNguoi] = useState<number>(2);

  const [loaiPhongs, setLoaiPhongs] = useState<LoaiPhong[]>([]);
  const [promos, setPromos] = useState<KhuyenMai[]>([]);
  const [services, setServices] = useState<DichVu[]>([]);
  const [reviews, setReviews] = useState<TongQuanDanhGia | null>(null);

  useEffect(() => {
    Promise.all([
      listLoaiPhongCongKhai().catch(() => []),
      listKhuyenMaiCongKhai().catch(() => []),
      listDichVuCongKhai().catch(() => []),
      getDanhGiaCongKhai().catch(() => null),
    ]).then(([lps, kms, svcs, revs]) => {
      setLoaiPhongs(lps);
      setPromos(kms);
      setServices(svcs.slice(0, 4));
      setReviews(revs);
    });
  }, []);

  function handleQuickSearch(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      nhan: ngayNhan,
      tra: ngayTra,
      soNguoi: String(soNguoi),
    });
    navigate(`/khach-hang/dat-phong?${params.toString()}`);
  }

  return (
    <DashboardLayout title="Trang chủ khách hàng">
      {/* Clean Hero with Real Interactive Search */}
      <section className="relative bg-navy text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/85 via-navy/80 to-navy" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-8">
          <div className="max-w-2xl space-y-3">
            {reviews && reviews.tongSoDanhGia > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-xs font-semibold text-gold">
                <Star size={13} className="fill-gold" /> {reviews.diemTrungBinh}/5.0 từ {reviews.tongSoDanhGia} đánh giá thực tế
              </div>
            )}
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight">
              Kỳ nghỉ trọn vẹn tại <span className="text-gold">Royal Hotel</span>
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Chọn ngày nhận — trả phòng và số lượng khách để kiểm tra ngay các phòng trống phù hợp nhất với nhu cầu của bạn.
            </p>
          </div>

          {/* Real Interactive Search Box */}
          <form
            onSubmit={handleQuickSearch}
            className="bg-white rounded-2xl p-4 sm:p-5 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end text-slate-800"
          >
            <div className="md:col-span-4 space-y-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Calendar size={14} className="text-gold-hover" /> Nhận phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                value={ngayNhan}
                onChange={(e) => setNgayNhan(e.target.value)}
                required
              />
            </div>

            <div className="md:col-span-4 space-y-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Calendar size={14} className="text-gold-hover" /> Trả phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                value={ngayTra}
                onChange={(e) => setNgayTra(e.target.value)}
                required
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Users size={14} className="text-gold-hover" /> Số khách
              </label>
              <select
                className="input-field"
                value={soNguoi}
                onChange={(e) => setSoNguoi(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} người
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="btn-gold w-full py-2.5 text-navy font-bold">
                <Search size={16} /> Tìm phòng
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Active Promotions */}
        {promos.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-navy">Ưu đãi đang áp dụng</h2>
                <p className="text-xs text-slate-500">Đưa mã này cho Lễ tân khi làm thủ tục Check-out để được giảm giá</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {promos.map((km) => (
                <div
                  key={km.maKM}
                  className="card-surface p-4 border-l-4 border-l-gold flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-navy text-gold font-mono font-bold text-xs">
                      <TicketPercent size={13} /> {km.maCode}
                    </span>
                    <h3 className="text-sm font-bold text-navy pt-1">{km.tenChuongTrinh}</h3>
                    <p className="text-xs text-slate-500">
                      Đơn tối thiểu {formatVND(km.donToiThieu)} • HSD:{" "}
                      {new Date(km.ngayKetThuc).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-emerald-700 shrink-0">
                    -{km.loaiGiam === "PHAN_TRAM" ? `${km.giaTri}%` : formatVND(km.giaTri)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Room Categories */}
        {loaiPhongs.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-navy">Các hạng phòng nổi bật</h2>
                <p className="text-xs text-slate-500">Đa dạng lựa chọn lưu trú theo giờ hoặc theo ngày đêm</p>
              </div>
              <Link
                to="/khach-hang/dat-phong"
                className="text-xs font-semibold text-navy hover:text-gold inline-flex items-center gap-1"
              >
                Xem tất cả phòng trống <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {loaiPhongs.map((lp) => (
                <div key={lp.maLoaiPhong} className="card-surface p-6 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-navy/8 text-navy flex items-center justify-center">
                        <BedDouble size={20} />
                      </span>
                      <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                        <Users size={13} /> Tối đa {lp.sucChua ?? 2} khách
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy">{lp.tenLoaiPhong}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                      {lp.moTa || "Phòng trang bị đầy đủ tiện nghi cao cấp."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Giá chỉ từ</span>
                      <strong className="text-base text-navy">{formatVND(lp.giaTheoNgay)}/đêm</strong>
                    </div>
                    <Link
                      to={`/khach-hang/dat-phong?maLoaiPhong=${lp.maLoaiPhong}`}
                      className="btn-primary py-2 px-4 text-xs"
                    >
                      Chọn phòng
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Hotel Services + Guest Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {services.length > 0 && (
            <div className="lg:col-span-5 card-surface p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <HandPlatter size={18} className="text-gold-hover" />
                <h3 className="text-base font-bold text-navy">Dịch vụ tiện ích tại khách sạn</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {services.map((dv) => (
                  <div key={dv.maDV} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{dv.tenDichVu}</p>
                      {dv.moTa && <p className="text-xs text-slate-500 truncate">{dv.moTa}</p>}
                    </div>
                    <span className="text-xs font-bold text-navy shrink-0">{formatVND(dv.donGia)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={`${services.length > 0 ? "lg:col-span-7" : "lg:col-span-12"} card-surface p-6 space-y-4`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star size={18} className="text-amber-500 fill-amber-400" />
                <h3 className="text-base font-bold text-navy">Cảm nhận từ khách đã lưu trú</h3>
              </div>
              <Link to="/khach-hang/danh-gia" className="text-xs font-semibold text-navy hover:text-gold">
                Viết đánh giá →
              </Link>
            </div>

            {!reviews || reviews.danhSach.length === 0 ? (
              <p className="text-sm text-slate-400 py-8 text-center">
                Hãy là vị khách đầu tiên chia sẻ trải nghiệm sau chuyến lưu trú của bạn!
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.danhSach.slice(0, 3).map((r) => (
                  <div key={r.maDG} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-navy">
                        {r.tenKhach} <span className="font-normal text-slate-400">• P.{r.soPhong}</span>
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            className={s <= r.soSao ? "fill-amber-400 text-amber-400" : "text-slate-200"}
                          />
                        ))}
                      </div>
                    </div>
                    {r.nhanXet && <p className="text-xs text-slate-600 leading-relaxed">"{r.nhanXet}"</p>}
                    {r.phanHoi && (
                      <p className="text-[11px] text-emerald-800 bg-emerald-50/70 px-2.5 py-1.5 rounded-lg flex items-start gap-1.5">
                        <CheckCircle2 size={12} className="mt-0.5 shrink-0" />
                        <span>
                          <strong>Royal Hotel:</strong> {r.phanHoi}
                        </span>
                      </p>
                    )}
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
