import RoomImage from "../../components/RoomImage";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { listLoaiPhongCongKhai, timPhongCongKhai } from "../../api/phongApi";
import { datPhongOnline } from "../../api/khachHangApi";
import { ApiClientError } from "../../api/client";
import type { HinhThucThue, LoaiPhong, Phong } from "../../types/auth";
import { AlertCircle, BedDouble, Calendar, Filter, Loader2, RotateCcw, Search, Users } from "lucide-react";

import { defaultStay, hotelNow, stayError } from "./stay";

export default function TimVaDatPhongPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [loaiPhongs, setLoaiPhongs] = useState<LoaiPhong[]>([]);
  const [maLoaiPhong, setMaLoaiPhong] = useState<string>(searchParams.get("maLoaiPhong") || "");
  const [soNguoi, setSoNguoi] = useState<string>(searchParams.get("soNguoi") || "");
  const [giaToiDa, setGiaToiDa] = useState<string>("");
  const [soPhong, setSoPhong] = useState<string>(searchParams.get("soPhong") || "");
  const [ngayGioNhan, setNgayGioNhan] = useState<string>(
    searchParams.get("nhan") || defaultStay().start
  );
  const [ngayGioTra, setNgayGioTra] = useState<string>(
    searchParams.get("tra") || defaultStay().end
  );

  const [items, setItems] = useState<Phong[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phongDangDat, setPhongDangDat] = useState<Phong | null>(null);

  const requestId = useRef(0);
  const [dirty, setDirty] = useState(false);

  function invalidate() {
    requestId.current++;
    setDirty(true);
    setLoading(false);
    setItems([]);
    setError(null);
  }

  async function runSearch(overrides?: {
    soPhong?: string;
    maLoaiPhong?: string;
    soNguoi?: string;
    giaToiDa?: string;
    ngayGioNhan?: string;
    ngayGioTra?: string;
  }) {
    const sp = overrides?.soPhong ?? soPhong;
    const mlp = overrides?.maLoaiPhong ?? maLoaiPhong;
    const sn = overrides?.soNguoi ?? soNguoi;
    const gtd = overrides?.giaToiDa ?? giaToiDa;
    const nhan = overrides?.ngayGioNhan ?? ngayGioNhan;
    const tra = overrides?.ngayGioTra ?? ngayGioTra;

    const id = ++requestId.current;
    setDirty(false);
    setItems([]);
    const issue = stayError(nhan, tra);
    if (issue) {
      setLoading(false);
      setError(issue);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await timPhongCongKhai({
        soPhong: sp.trim() || undefined,
        trangThai: "TRONG",
        maLoaiPhong: mlp ? Number(mlp) : undefined,
        soNguoi: sn ? Number(sn) : undefined,
        giaToiDa: gtd ? Number(gtd) : undefined,
        ngayGioNhan: nhan ? (nhan.length === 16 ? `${nhan}:00` : nhan) : undefined,
        ngayGioTra: tra ? (tra.length === 16 ? `${tra}:00` : tra) : undefined,
      });
      if (id === requestId.current) setItems(data);
    } catch (err) {
      if (id === requestId.current) setError(err instanceof ApiClientError ? err.message : "Không tìm kiếm được phòng.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  useEffect(() => {
    listLoaiPhongCongKhai()
      .then(setLoaiPhongs)
      .catch(() => {});
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectRoom(room: Phong) {
    if (session) return setPhongDangDat(room);
    const filters = new URLSearchParams({
      nhan: ngayGioNhan, tra: ngayGioTra, maLoaiPhong, soNguoi, soPhong: room.soPhong,
    });
    navigate("/login", { state: { booking: filters.toString() } });
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    runSearch();
  }

  function handleReset() {
    const defNhan = defaultStay().start;
    const defTra = defaultStay().end;
    setSoPhong("");
    setMaLoaiPhong("");
    setSoNguoi("");
    setGiaToiDa("");
    setNgayGioNhan(defNhan);
    setNgayGioTra(defTra);
    runSearch({
      soPhong: "",
      maLoaiPhong: "",
      soNguoi: "",
      giaToiDa: "",
      ngayGioNhan: defNhan,
      ngayGioTra: defTra,
    });
  }

  return (
    <DashboardLayout title="Tìm & Đặt phòng">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <header className="rounded-2xl bg-navy px-6 py-6 sm:px-8 sm:py-8 text-white shadow-luxury">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-200">Royal Hotel</p>
          <h1 className="mt-2 text-2xl sm:text-4xl font-serif text-white">Chọn phòng cho kỳ nghỉ</h1>
          <p className="mt-2 text-sm text-slate-200">Lịch phòng theo giờ Việt Nam (GMT+7). Thanh toán tại khách sạn.</p>
        </header>

        <form onSubmit={handleSearch} onChange={invalidate} className="card-surface p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Calendar size={13} className="text-gold-hover" /> Nhận phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                min={hotelNow()} aria-label="Nhận phòng" value={ngayGioNhan}
                onChange={(e) => setNgayGioNhan(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Calendar size={13} className="text-gold-hover" /> Trả phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                min={ngayGioNhan} aria-label="Trả phòng" value={ngayGioTra}
                onChange={(e) => setNgayGioTra(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Hạng phòng</label>
              <select
                className="input-field"
                value={maLoaiPhong}
                onChange={(e) => setMaLoaiPhong(e.target.value)}
              >
                <option value="">Tất cả hạng phòng</option>
                {loaiPhongs.map((lp) => (
                  <option key={lp.maLoaiPhong} value={lp.maLoaiPhong}>
                    {lp.tenLoaiPhong}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Số lượng khách</label>
              <select
                className="input-field"
                value={soNguoi}
                onChange={(e) => setSoNguoi(e.target.value)}
              >
                <option value="">Không giới hạn</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    Từ {n} khách trở lên
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Số phòng (vd: 201)..."
                value={soPhong}
                onChange={(e) => setSoPhong(e.target.value)}
                className="input-field min-w-0"
              />
              <select
                value={giaToiDa}
                onChange={(e) => setGiaToiDa(e.target.value)}
                className="input-field min-w-0"
              >
                <option value="">Mọi mức giá / ngày</option>
                <option value="600000">Tối đa 600.000đ / ngày</option>
                <option value="1000000">Tối đa 1.000.000đ / ngày</option>
                <option value="1500000">Tối đa 1.500.000đ / ngày</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={handleReset} className="btn-secondary py-2 px-3 text-xs">
                <RotateCcw size={14} /> Đặt lại
              </button>
              <button type="submit" className="btn-primary grow text-sm">
                <Filter size={14} /> Tìm phòng
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2.5">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {dirty ? (
          <p role="status" className="text-center text-slate-600 py-6">Bạn đã đổi điều kiện tìm kiếm. Bấm “Tìm phòng” để cập nhật lịch trống.</p>
        ) : error ? null : loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="animate-spin" size={30} />
            <p className="text-sm">Đang kiểm tra phòng trống...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="card-surface py-16 text-center space-y-2">
            <Search size={32} className="mx-auto text-slate-300" />
            <p className="text-sm font-medium text-slate-500">
              Không tìm thấy phòng trống phù hợp với tiêu chí lọc hiện tại.
            </p>
          </div>
        ) : (
          <section>
          <h2 className="mb-4 text-lg">{items.length} phòng phù hợp</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p) => (
              <div
                key={p.maPhong}
                className="card-surface group overflow-hidden p-5 flex flex-col justify-between gap-4 hover:shadow-luxury hover:border-gold/50 transition-all"
              >
                <div className="-mx-5 -mt-5"><RoomImage id={p.loaiPhong.maLoaiPhong} /></div>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 h-10 rounded-xl bg-navy text-gold flex items-center justify-center shrink-0">
                        <BedDouble size={20} />
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-navy">Phòng {p.soPhong}</h3>
                        <p className="text-xs font-medium text-slate-500">
                          {p.loaiPhong.tenLoaiPhong} • Tầng {p.tang ?? "—"}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
                      Trống theo lịch
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {p.loaiPhong.moTa || "Phòng đầy đủ tiện nghi tiêu chuẩn khách sạn."}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Users size={14} className="text-gold-hover" /> Sức chứa tối đa {p.loaiPhong.sucChua ?? 2} khách
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div>
                      <span className="text-xs text-slate-600 block">Theo ngày</span>
                      <strong className="text-sm text-navy">{formatVND(p.loaiPhong.giaTheoNgay)}</strong>
                    </div>
                    <div>
                      <span className="text-xs text-slate-600 block">Theo giờ</span>
                      <strong className="text-sm text-navy">{formatVND(p.loaiPhong.giaTheoGio)}</strong>
                    </div>
                  </div>
                </div>

                <button onClick={() => selectRoom(p)} className="btn-primary w-full py-2.5">
                  {session ? "Đặt phòng này" : "Đăng nhập để đặt phòng"}
                </button>
              </div>
            ))}
          </div>
          </section>
        )}
      </div>

      {phongDangDat && (
        <DatPhongModal
          phong={phongDangDat}
          initialNhan={ngayGioNhan}
          initialTra={ngayGioTra}
          onClose={() => setPhongDangDat(null)}
        />
      )}
    </DashboardLayout>
  );
}

function DatPhongModal({
  phong,
  initialNhan,
  initialTra,
  onClose,
}: {
  phong: Phong;
  initialNhan: string;
  initialTra: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [hinhThucThue, setHinhThucThue] = useState<HinhThucThue>("THEO_NGAY");
  const [ngayGioNhan, setNgayGioNhan] = useState(initialNhan);
  const [ngayGioTra, setNgayGioTra] = useState(initialTra);
  const [ghiChu, setGhiChu] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const donGia = hinhThucThue === "THEO_GIO" ? phong.loaiPhong.giaTheoGio : phong.loaiPhong.giaTheoNgay;
  const soDon = (() => {
    const ms = Date.parse(ngayGioTra + "Z") - Date.parse(ngayGioNhan + "Z");
    if (!Number.isFinite(ms) || ms <= 0) return 0;
    return hinhThucThue === "THEO_GIO" ? Math.max(1, Math.ceil(ms / 3_600_000)) : Math.max(1, Math.ceil(ms / 86_400_000));
  })();
  const tamTinh = donGia * soDon;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const issue = stayError(ngayGioNhan, ngayGioTra);
    if (issue) {
      setError(issue);
      return;
    }

    setSaving(true);
    try {
      await datPhongOnline({
        maPhong: phong.maPhong,
        hinhThucThue,
        ngayGioNhanDuKien: ngayGioNhan.length === 16 ? `${ngayGioNhan}:00` : ngayGioNhan,
        ngayGioTraDuKien: ngayGioTra.length === 16 ? `${ngayGioTra}:00` : ngayGioTra,
        ghiChu: ghiChu.trim() || undefined,
      });
      showToast(`Đã gửi yêu cầu đặt phòng P.${phong.soPhong}!`);
      onClose();
      navigate("/khach-hang/don-cua-toi");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đặt phòng thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Đặt Phòng ${phong.soPhong}`}
      subtitle={`${phong.loaiPhong.tenLoaiPhong} • Tối đa ${phong.loaiPhong.sucChua ?? 2} khách`}
      onClose={saving ? () => {} : onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Hình thức thuê</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setHinhThucThue("THEO_NGAY")}
              className={`py-2.5 rounded-lg text-xs font-semibold border ${
                hinhThucThue === "THEO_NGAY"
                  ? "bg-navy text-white border-navy"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              Theo ngày ({formatVND(phong.loaiPhong.giaTheoNgay)}/ngày)
            </button>
            <button
              type="button"
              onClick={() => setHinhThucThue("THEO_GIO")}
              className={`py-2.5 rounded-lg text-xs font-semibold border ${
                hinhThucThue === "THEO_GIO"
                  ? "bg-navy text-white border-navy"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              Theo giờ ({formatVND(phong.loaiPhong.giaTheoGio)}/giờ)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Nhận phòng</label>
            <input
              type="datetime-local"
              className="input-field"
              min={hotelNow()} aria-label="Nhận phòng" value={ngayGioNhan}
              onChange={(e) => setNgayGioNhan(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Trả phòng</label>
            <input
              type="datetime-local"
              className="input-field"
              min={ngayGioNhan} aria-label="Trả phòng" value={ngayGioTra}
              onChange={(e) => setNgayGioTra(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Yêu cầu đặc biệt (tuỳ chọn)</label>
          <textarea
            className="input-field min-h-[70px]"
            placeholder="Ví dụ: Nhận phòng trễ, cần phòng yên tĩnh..."
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
          />
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap gap-2 items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 block">
              Tạm tính ({soDon} {hinhThucThue === "THEO_GIO" ? "giờ" : "ngày"})
            </span>
            <span className="text-xs text-slate-600">Thanh toán tại khách sạn khi trả phòng</span>
          </div>
          <strong className="text-xl text-emerald-700">{formatVND(tamTinh)}</strong>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button type="button" onClick={onClose} disabled={saving} className="btn-secondary">
            Huỷ
          </button>
          <button className="btn-primary px-6" type="submit" disabled={saving}>
            {saving && <Loader2 className="animate-spin" size={15} />}
            Gửi yêu cầu đặt phòng
          </button>
        </div>
      </form>
    </Modal>
  );
}
