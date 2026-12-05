import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { listLoaiPhongCongKhai, timPhongCongKhai } from "../../api/phongApi";
import { datPhongOnline } from "../../api/khachHangApi";
import { ApiClientError } from "../../api/client";
import type { HinhThucThue, LoaiPhong, Phong } from "../../types/auth";
import { AlertCircle, BedDouble, Calendar, Filter, Loader2, RotateCcw, Search, Users } from "lucide-react";

function localDateTimeOffset(days: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

export default function TimVaDatPhongPage() {
  const [searchParams] = useSearchParams();

  const [loaiPhongs, setLoaiPhongs] = useState<LoaiPhong[]>([]);
  const [maLoaiPhong, setMaLoaiPhong] = useState<string>(searchParams.get("maLoaiPhong") || "");
  const [soNguoi, setSoNguoi] = useState<string>(searchParams.get("soNguoi") || "");
  const [giaToiDa, setGiaToiDa] = useState<string>("");
  const [soPhong, setSoPhong] = useState<string>("");
  const [ngayGioNhan, setNgayGioNhan] = useState<string>(
    searchParams.get("nhan") || localDateTimeOffset(0, Math.min(22, new Date().getHours() + 2))
  );
  const [ngayGioTra, setNgayGioTra] = useState<string>(
    searchParams.get("tra") || localDateTimeOffset(1, 12)
  );

  const [items, setItems] = useState<Phong[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phongDangDat, setPhongDangDat] = useState<Phong | null>(null);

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
      setItems(data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tìm kiếm được phòng.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    listLoaiPhongCongKhai()
      .then(setLoaiPhongs)
      .catch(() => {});
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    runSearch();
  }

  function handleReset() {
    const defNhan = localDateTimeOffset(0, Math.min(22, new Date().getHours() + 2));
    const defTra = localDateTimeOffset(1, 12);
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
        <div>
          <h1 className="text-2xl font-bold text-navy">Tìm & Đặt phòng trực tuyến</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Hệ thống tự động kiểm tra lịch trống theo khung thời gian bạn chọn để không bị trùng đơn.
          </p>
        </div>

        {/* Multi-criteria Search Form */}
        <form onSubmit={handleSearch} className="card-surface p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Calendar size={13} className="text-gold-hover" /> Nhận phòng
              </label>
              <input
                type="datetime-local"
                className="input-field"
                value={ngayGioNhan}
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
                value={ngayGioTra}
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
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    Từ {n} khách trở lên
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Số phòng (vd: 201)..."
                value={soPhong}
                onChange={(e) => setSoPhong(e.target.value)}
                className="input-field w-44 py-2 text-xs"
              />
              <select
                value={giaToiDa}
                onChange={(e) => setGiaToiDa(e.target.value)}
                className="input-field w-48 py-2 text-xs"
              >
                <option value="">Mọi mức giá / ngày</option>
                <option value="600000">Dưới 600.000đ / ngày</option>
                <option value="1000000">Dưới 1.000.000đ / ngày</option>
                <option value="1500000">Dưới 1.500.000đ / ngày</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={handleReset} className="btn-secondary py-2 px-3 text-xs">
                <RotateCcw size={14} /> Đặt lại
              </button>
              <button type="submit" className="btn-primary py-2 px-5 text-xs">
                <Filter size={14} /> Lọc phòng trống ({items.length})
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2.5">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p) => (
              <div
                key={p.maPhong}
                className="card-surface p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
              >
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
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Còn trống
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
                      <span className="text-[11px] text-slate-400 block">Theo ngày</span>
                      <strong className="text-sm text-navy">{formatVND(p.loaiPhong.giaTheoNgay)}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Theo giờ</span>
                      <strong className="text-sm text-navy">{formatVND(p.loaiPhong.giaTheoGio)}</strong>
                    </div>
                  </div>
                </div>

                <button onClick={() => setPhongDangDat(p)} className="btn-primary w-full py-2.5">
                  Đặt phòng này
                </button>
              </div>
            ))}
          </div>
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
    const ms = new Date(ngayGioTra).getTime() - new Date(ngayGioNhan).getTime();
    if (ms <= 0) return 0;
    return hinhThucThue === "THEO_GIO" ? Math.max(1, Math.ceil(ms / 3_600_000)) : Math.max(1, Math.ceil(ms / 86_400_000));
  })();
  const tamTinh = donGia * soDon;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (new Date(ngayGioTra) <= new Date(ngayGioNhan)) {
      setError("Ngày giờ trả phải sau ngày giờ nhận.");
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
      onClose={onClose}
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
              Theo ngày ({formatVND(phong.loaiPhong.giaTheoNgay)}/đêm)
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
              value={ngayGioNhan}
              onChange={(e) => setNgayGioNhan(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Trả phòng</label>
            <input
              type="datetime-local"
              className="input-field"
              value={ngayGioTra}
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

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 block">
              Tạm tính ({soDon} {hinhThucThue === "THEO_GIO" ? "giờ" : "đêm"})
            </span>
            <span className="text-[11px] text-slate-400">Thanh toán tại khách sạn khi trả phòng</span>
          </div>
          <strong className="text-xl text-emerald-700">{formatVND(tamTinh)}</strong>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary">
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
