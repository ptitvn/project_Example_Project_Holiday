import HotelGallery from "../../components/HotelGallery";
import { roomImage } from "../../components/roomPhoto";
import "./landing.css";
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
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  HandPlatter,
  Search,
  Star,
  TicketPercent,
  Users,
} from "lucide-react";

import { defaultStay, hotelNow, stayError } from "./stay";

export default function KhachHangHome() {
  const navigate = useNavigate();

  const [ngayNhan, setNgayNhan] = useState(() => defaultStay().start);
  const [ngayTra, setNgayTra] = useState(() => defaultStay().end);
  const [soNguoi, setSoNguoi] = useState<number>(2);

  const [status, setStatus] = useState<"loading" | "failed" | "ready">("loading");
  const [rate, setRate] = useState<"day" | "hour">("day");
  const [loaiPhongs, setLoaiPhongs] = useState<LoaiPhong[]>([]);
  const [promos, setPromos] = useState<KhuyenMai[]>([]);
  const [services, setServices] = useState<DichVu[]>([]);
  const [reviews, setReviews] = useState<TongQuanDanhGia | null>(null);

  useEffect(() => {
    Promise.all([
      listLoaiPhongCongKhai().catch(() => null),
      listKhuyenMaiCongKhai().catch(() => []),
      listDichVuCongKhai().catch(() => []),
      getDanhGiaCongKhai().catch(() => null),
    ]).then(([lps, kms, svcs, revs]) => {
      setStatus(lps ? "ready" : "failed");
      setLoaiPhongs(lps ?? []);
      setPromos(kms);
      setServices(svcs.slice(0, 4));
      setReviews(revs);
    });
  }, []);

  const [issue, setIssue] = useState<string | null>(null);

  function handleQuickSearch(e: FormEvent) {
    e.preventDefault();
    const issue = stayError(ngayNhan, ngayTra);
    if (issue) return setIssue(issue);
    const params = new URLSearchParams({
      nhan: ngayNhan,
      tra: ngayTra,
      soNguoi: String(soNguoi),
    });
    navigate(`/khach-hang/dat-phong?${params.toString()}`);
  }

  return (
    <DashboardLayout title="Trang chủ khách hàng">
      <section id="kham-pha" className="rh-hero">
        <HotelGallery />
        <div className="rh-title">
          <div className="rh-kicker">Royal Hotel</div>
          <h1>Một kỳ nghỉ<br /><em>thật riêng.</em></h1>
          <p>Chọn căn phòng bạn yêu thích, dù chỉ vài giờ thư giãn hay cả một kỳ nghỉ dài.</p>
          {reviews && reviews.tongSoDanhGia > 0 && (
            <span className="mt-4 flex items-center gap-2 text-sm"><Star size={15} className="fill-amber-200 text-amber-200"/>
              {reviews.diemTrungBinh}/5 · {reviews.tongSoDanhGia} đánh giá
            </span>
          )}
        </div>
        <div className="rh-form">
          <form
            noValidate
            onSubmit={handleQuickSearch} onChange={() => setIssue(null)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end text-slate-800"
          >
            <div className="lg:col-span-4 space-y-1">
              <label htmlFor="ngayNhan" className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Calendar size={14} className="text-gold-hover" /> Nhận phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                min={hotelNow()} id="ngayNhan" value={ngayNhan}
                onChange={(e) => setNgayNhan(e.target.value)}
                required
              />
            </div>

            <div className="lg:col-span-4 space-y-1">
              <label htmlFor="ngayTra" className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Calendar size={14} className="text-gold-hover" /> Trả phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                min={ngayNhan} id="ngayTra" value={ngayTra}
                onChange={(e) => setNgayTra(e.target.value)}
                required
              />
            </div>

            <div className="lg:col-span-2 space-y-1">
              <label htmlFor="soNguoi" className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Users size={14} className="text-gold-hover" /> Số khách
              </label>
              <select
                className="input-field"
                id="soNguoi" value={soNguoi}
                onChange={(e) => setSoNguoi(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} người
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <button type="submit" className="btn-gold w-full py-2.5 text-navy font-bold">
                <Search size={16} /> Tìm phòng
              </button>
            </div>
            {issue && <p role="alert" className="lg:col-span-12 text-red-700 text-sm">{issue}</p>}
          </form>
        </div>
      </section>

      <div className="rh-content max-w-7xl mx-auto px-5 sm:px-10 space-y-14">
        <section id="hang-phong" className="rh-reveal">
          <div className="rh-kicker">Lưu trú</div>
          <div className="flex flex-wrap items-center justify-between gap-5 mt-3 mb-7">
            <h2>Chọn hạng phòng</h2>
            <div role="group" aria-label="Xem đơn giá" className="rh-switch">
              <button aria-pressed={rate === "day"} onClick={() => setRate("day")}>Theo ngày</button>
              <button aria-pressed={rate === "hour"} onClick={() => setRate("hour")}>Theo giờ</button>
            </div>
          </div>
          {loaiPhongs.length === 0 && <p role="status" className="py-6 text-slate-600">
            {status === "loading" ? "Đang tải hạng phòng…" : status === "failed" ? "Không tải được hạng phòng. Vui lòng thử lại sau." : "Chưa có hạng phòng để hiển thị."}
          </p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loaiPhongs.map((lp) => (
              <Link key={lp.maLoaiPhong} className="rh-room"
                to={
                  stayError(ngayNhan, ngayTra)
                    ? `/khach-hang/dat-phong?maLoaiPhong=${lp.maLoaiPhong}&soNguoi=${soNguoi}`
                    : `/khach-hang/dat-phong?maLoaiPhong=${lp.maLoaiPhong}&nhan=${ngayNhan}&tra=${ngayTra}&soNguoi=${soNguoi}`
                }>
                <img src={roomImage(lp.maLoaiPhong)} alt="" loading="lazy" />
                <span className="rh-price">{formatVND(rate === "day" ? lp.giaTheoNgay : lp.giaTheoGio)} / {rate === "day" ? "ngày" : "giờ"}</span>
                <div className="rh-room-info">
                  <h3>{lp.tenLoaiPhong}</h3>
                  <p className="flex gap-2 items-center text-sm mt-2"><Users size={16}/> Tối đa {lp.sucChua ?? 2} khách</p>
                  {lp.moTa && <p className="line-clamp-2 text-sm mt-2 text-white/90">{lp.moTa}</p>}
                </div>
                <span className="rh-open"><ArrowUpRight size={21}/></span>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between mt-5 gap-3">
            <span className="text-xs text-slate-500">Hình ảnh mang tính minh họa. Giờ nhận và trả phòng theo giờ Việt Nam.</span>
            <Link className="inline-flex gap-2 items-center font-semibold" to={
              stayError(ngayNhan, ngayTra)
                ? `/khach-hang/dat-phong?soNguoi=${soNguoi}`
                : `/khach-hang/dat-phong?nhan=${ngayNhan}&tra=${ngayTra}&soNguoi=${soNguoi}`
            }>Xem tất cả phòng trống <ArrowRight size={16}/></Link>
          </div>
        </section>
        {/* Active Promotions */}
        {promos.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-navy">Ưu đãi đang áp dụng</h2>
                <p className="text-xs text-slate-500">Đưa mã này cho Lễ tân khi làm thủ tục Check-out để được giảm giá</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

        {/* Hotel Services + Guest Reviews */}
        <div id="trai-nghiem" className="rh-reveal grid grid-cols-1 lg:grid-cols-12 gap-6">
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
              <Link to="/khach-hang/danh-gia" className="text-xs font-semibold text-navy hover:text-gold whitespace-nowrap shrink-0">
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
      <footer className="rh-footer"><span>Royal Hotel</span><a href="#kham-pha">Về đầu trang ↑</a></footer>
    </DashboardLayout>
  );
}
