import { useEffect, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { listPhongSoDo, datPhongTaiQuay, kiemTraPhongConTrong } from "../../api/leTanApi";
import { ApiClientError } from "../../api/client";
import type { HinhThucThue, Phong } from "../../types/auth";
import { Loader2, AlertCircle, CheckCircle2, UserPlus } from "lucide-react";

function defaultNhan(): string {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  return d.toISOString().slice(0, 16);
}
function defaultTra(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(12, 0, 0, 0);
  return d.toISOString().slice(0, 16);
}

export default function DatPhongTaiQuayPage() {
  const [phongList, setPhongList] = useState<Phong[]>([]);
  const [loadingPhong, setLoadingPhong] = useState(true);

  const [maPhong, setMaPhong] = useState<number>(0);
  const [hinhThucThue, setHinhThucThue] = useState<HinhThucThue>("THEO_NGAY");
  const [ngayGioNhan, setNgayGioNhan] = useState(defaultNhan());
  const [ngayGioTra, setNgayGioTra] = useState(defaultTra());
  const [hoTenKhach, setHoTenKhach] = useState("");
  const [soDienThoaiKhach, setSoDienThoaiKhach] = useState("");
  const [ghiChu, setGhiChu] = useState("");

  const [checking, setChecking] = useState(false);
  const [conTrong, setConTrong] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [thanhCong, setThanhCong] = useState<string | null>(null);

  async function loadPhong() {
    setLoadingPhong(true);
    try {
      const ds = await listPhongSoDo();
      setPhongList(ds.filter((p) => p.trangThai === "TRONG"));
    } catch {
      // im lang - danh sach phong se rong, form van dung duoc neu nhap tay ma phong
    } finally {
      setLoadingPhong(false);
    }
  }

  useEffect(() => {
    loadPhong();
  }, []);

  async function handleCheckAvailability() {
    if (!maPhong) return;
    setChecking(true);
    setConTrong(null);
    try {
      const ok = await kiemTraPhongConTrong(
        maPhong,
        new Date(ngayGioNhan).toISOString(),
        new Date(ngayGioTra).toISOString()
      );
      setConTrong(ok);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không kiểm tra được tình trạng phòng.");
    } finally {
      setChecking(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setThanhCong(null);

    if (!maPhong) {
      setError("Vui lòng chọn phòng.");
      return;
    }
    if (new Date(ngayGioTra) <= new Date(ngayGioNhan)) {
      setError("Ngày giờ trả phải sau ngày giờ nhận.");
      return;
    }

    setSaving(true);
    try {
      const res = await datPhongTaiQuay({
        maPhong,
        hinhThucThue,
        ngayGioNhanDuKien: new Date(ngayGioNhan).toISOString(),
        ngayGioTraDuKien: new Date(ngayGioTra).toISOString(),
        hoTenKhach,
        soDienThoaiKhach,
        ghiChu: ghiChu || undefined,
      });
      setThanhCong(`Đã đặt phòng ${res.phong.soPhong} cho khách "${hoTenKhach}".`);
      setHoTenKhach("");
      setSoDienThoaiKhach("");
      setGhiChu("");
      setConTrong(null);
      await loadPhong();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đặt phòng thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout title="Đặt phòng tại quầy">
      <div className="max-w-3xl space-y-8">
        <div>
          <div className="flex items-center gap-2 text-gold mb-2">
            <UserPlus size={16} />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Walk-in Guest</span>
          </div>
          <h3 className="text-3xl font-serif text-navy mb-2">Đặt phòng cho khách vãng lai</h3>
          <p className="text-gray-500 font-light">Dành cho khách đến trực tiếp quầy lễ tân, không cần tài khoản.</p>
        </div>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3">
            <AlertCircle size={18} /> {error}
          </div>
        )}
        {thanhCong && (
          <div className="p-4 bg-success/10 border border-success/20 rounded-sm text-success text-sm flex items-center gap-3">
            <CheckCircle2 size={18} /> {thanhCong}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-sm border border-gray-100 shadow-sm p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Họ tên khách</label>
              <input
                className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold"
                value={hoTenKhach}
                onChange={(e) => setHoTenKhach(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Số điện thoại</label>
              <input
                className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold"
                value={soDienThoaiKhach}
                onChange={(e) => setSoDienThoaiKhach(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Phòng</label>
            <select
              className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold"
              value={maPhong}
              onChange={(e) => {
                setMaPhong(Number(e.target.value));
                setConTrong(null);
              }}
              required
            >
              <option value={0} disabled>
                {loadingPhong ? "Đang tải danh sách phòng..." : "-- Chọn phòng trống --"}
              </option>
              {phongList.map((p) => (
                <option key={p.maPhong} value={p.maPhong}>
                  {p.soPhong} — {p.loaiPhong.tenLoaiPhong} (Tầng {p.tang ?? "-"})
                </option>
              ))}
            </select>
          </div>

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
                onChange={(e) => {
                  setNgayGioNhan(e.target.value);
                  setConTrong(null);
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Trả phòng</label>
              <input
                type="datetime-local"
                className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold"
                value={ngayGioTra}
                onChange={(e) => {
                  setNgayGioTra(e.target.value);
                  setConTrong(null);
                }}
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleCheckAvailability}
              disabled={!maPhong || checking}
              className="px-6 py-2.5 border border-navy text-navy text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-navy hover:text-white transition-all flex items-center gap-2"
            >
              {checking && <Loader2 className="animate-spin" size={14} />}
              Kiểm tra còn trống
            </button>
            {conTrong === true && (
              <span className="text-success text-xs font-bold flex items-center gap-1">
                <CheckCircle2 size={14} /> Phòng còn trống trong khoảng này
              </span>
            )}
            {conTrong === false && (
              <span className="text-danger text-xs font-bold flex items-center gap-1">
                <AlertCircle size={14} /> Phòng đã có người đặt trong khoảng này
              </span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Ghi chú (tuỳ chọn)</label>
            <textarea
              className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold min-h-[70px] italic"
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-navy text-white font-bold py-4 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3"
          >
            {saving && <Loader2 className="animate-spin" size={14} />}
            Xác nhận đặt phòng
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
