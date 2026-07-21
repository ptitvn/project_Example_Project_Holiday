import { useEffect, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { timPhongCongKhai } from "../../api/phongApi";
import { datPhongOnline } from "../../api/khachHangApi";
import { ApiClientError } from "../../api/client";
import type { Phong, HinhThucThue } from "../../types/auth";
import { IconSearch, IconBed } from "../../components/Icons";
import { Loader2, AlertCircle, CheckCircle2, Sparkles, Users } from "lucide-react";

function formatTien(n: number): string {
  return n.toLocaleString("vi-VN") + " đ";
}

function defaultNhan(): string {
  const d = new Date();
  d.setHours(d.getHours() + 2, 0, 0, 0);
  return d.toISOString().slice(0, 16);
}
function defaultTra(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(12, 0, 0, 0);
  return d.toISOString().slice(0, 16);
}

export default function TimVaDatPhongPage() {
  const [soPhong, setSoPhong] = useState("");
  const [items, setItems] = useState<Phong[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [phongDangDat, setPhongDangDat] = useState<Phong | null>(null);

  async function timPhong(soPhongLoc?: string) {
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      setItems(await timPhongCongKhai({ soPhong: soPhongLoc || undefined, trangThai: "TRONG" }));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tìm kiếm được phòng.");
    } finally {
      setLoading(false);
    }
  }

  // Vao trang la hien het phong con trong luon, khong bat nguoi dung phai bam Tim truoc.
  useEffect(() => {
    timPhong();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    timPhong(soPhong);
  }

  return (
    <DashboardLayout title="Tìm & Đặt phòng">
      <div className="max-w-7xl mx-auto px-6 py-16 space-y-14">
        <div className="text-center max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-gold mb-4">
            <Sparkles size={16} />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Đặt phòng trực tuyến</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-serif text-navy mb-4">Tìm phòng phù hợp với bạn</h2>
          <p className="text-gray-500 font-light">Nhập số phòng (tuỳ chọn) để lọc, hoặc bỏ trống để xem toàn bộ phòng còn trống.</p>
        </div>

        <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-3">
          <input
            type="text"
            placeholder="Tìm theo số phòng (vd: 101)..."
            value={soPhong}
            onChange={(e) => setSoPhong(e.target.value)}
            className="flex-1 px-5 py-4 bg-white border border-gray-100 rounded-sm text-sm focus:outline-none focus:border-gold shadow-sm"
          />
          <button
            type="submit"
            className="px-8 py-4 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all flex items-center gap-2 shadow-lg"
          >
            <IconSearch size={16} /> Tìm
          </button>
        </form>

        {error && (
          <div className="max-w-xl mx-auto p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6 text-gray-300">
            <Loader2 className="animate-spin" size={40} strokeWidth={1} />
            <p className="font-serif italic tracking-widest uppercase">Đang tìm phòng...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((p) => (
              <div
                key={p.maPhong}
                className="bg-white rounded-sm border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col border-b-4 border-b-gold/30"
              >
                <div className="p-8 space-y-5 flex-1">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-full bg-gold/5 border border-gold/10 flex items-center justify-center">
                      <IconBed size={20} className="text-gold" />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-success/10 text-success">
                      Còn trống
                    </span>
                  </div>
                  <div>
                    <h5 className="text-2xl font-serif text-navy">Phòng {p.soPhong}</h5>
                    <p className="text-sm text-gray-400">{p.loaiPhong.tenLoaiPhong} · Tầng {p.tang ?? "-"}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users size={14} className="text-gold" /> Tối đa {p.loaiPhong.sucChua ?? "-"} khách
                  </div>
                  <div className="py-4 border-y border-gray-50 flex justify-between text-sm">
                    <div>
                      <span className="text-[9px] text-gray-300 uppercase tracking-widest block">Theo giờ</span>
                      <span className="font-bold text-navy">{formatTien(p.loaiPhong.giaTheoGio)}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-300 uppercase tracking-widest block">Theo ngày</span>
                      <span className="font-bold text-navy">{formatTien(p.loaiPhong.giaTheoNgay)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setPhongDangDat(p)}
                    className="w-full py-3 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all"
                  >
                    Đặt phòng này
                  </button>
                </div>
              </div>
            ))}
            {searched && !loading && items.length === 0 && (
              <div className="col-span-full py-24 text-center text-gray-300 font-serif italic text-lg">
                Không tìm thấy phòng trống phù hợp.
              </div>
            )}
          </div>
        )}
      </div>

      {phongDangDat && (
        <DatPhongModal phong={phongDangDat} onClose={() => setPhongDangDat(null)} />
      )}
    </DashboardLayout>
  );
}

function DatPhongModal({ phong, onClose }: { phong: Phong; onClose: () => void }) {
  const [hinhThucThue, setHinhThucThue] = useState<HinhThucThue>("THEO_NGAY");
  const [ngayGioNhan, setNgayGioNhan] = useState(defaultNhan());
  const [ngayGioTra, setNgayGioTra] = useState(defaultTra());
  const [ghiChu, setGhiChu] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [thanhCong, setThanhCong] = useState(false);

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
        ngayGioNhanDuKien: new Date(ngayGioNhan).toISOString(),
        ngayGioTraDuKien: new Date(ngayGioTra).toISOString(),
        ghiChu: ghiChu || undefined,
      });
      setThanhCong(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đặt phòng thất bại.");
    } finally {
      setSaving(false);
    }
  }

  if (thanhCong) {
    return (
      <Modal title="Đặt phòng thành công" onClose={onClose}>
        <div className="py-10 flex flex-col items-center text-center gap-4">
          <CheckCircle2 size={56} className="text-success" />
          <p className="text-gray-600 font-light">
            Đơn đặt phòng <strong>{phong.soPhong}</strong> đã được gửi, đang chờ khách sạn xác nhận.
            Bạn có thể theo dõi trạng thái trong mục "Đơn của tôi".
          </p>
          <button
            className="mt-4 px-8 py-3 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={`Đặt phòng ${phong.soPhong}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-6 pt-6">
        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-xs italic flex items-center gap-3">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Hình thức thuê</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setHinhThucThue("THEO_GIO")}
              className={`flex-1 py-3 rounded-sm text-xs font-bold uppercase tracking-widest border transition-all ${
                hinhThucThue === "THEO_GIO" ? "bg-navy text-white border-navy" : "bg-gray-50 text-gray-400 border-gray-100"
              }`}
            >
              Theo giờ
            </button>
            <button
              type="button"
              onClick={() => setHinhThucThue("THEO_NGAY")}
              className={`flex-1 py-3 rounded-sm text-xs font-bold uppercase tracking-widest border transition-all ${
                hinhThucThue === "THEO_NGAY" ? "bg-navy text-white border-navy" : "bg-gray-50 text-gray-400 border-gray-100"
              }`}
            >
              Theo ngày
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Nhận phòng</label>
            <input
              type="datetime-local"
              className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold"
              value={ngayGioNhan}
              onChange={(e) => setNgayGioNhan(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Trả phòng</label>
            <input
              type="datetime-local"
              className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold"
              value={ngayGioTra}
              onChange={(e) => setNgayGioTra(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Ghi chú (tuỳ chọn)</label>
          <textarea
            className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold min-h-[70px] italic"
            placeholder="Yêu cầu thêm..."
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
          />
        </div>

        <div className="p-5 bg-gold/5 border border-gold/20 rounded-sm flex items-center justify-between">
          <span className="text-[10px] font-bold text-navy uppercase tracking-widest">Tạm tính</span>
          <span className="text-xl font-bold text-navy font-serif">{formatTien(tamTinh)}</span>
        </div>

        <button
          className="w-full bg-navy text-white font-bold py-4 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3"
          type="submit"
          disabled={saving}
        >
          {saving && <Loader2 className="animate-spin" size={14} />}
          Xác nhận đặt phòng
        </button>
      </form>
    </Modal>
  );
}
