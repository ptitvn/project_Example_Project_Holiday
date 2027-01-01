import { hotelNow } from "../khach-hang/stay";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { listPhongSoDo, datPhongTaiQuay, kiemTraPhongConTrong } from "../../api/leTanApi";
import { ApiClientError } from "../../api/client";
import type { HinhThucThue, Phong } from "../../types/auth";
import { Loader2, AlertCircle, CheckCircle2, CalendarCheck, KeyRound, Calculator } from "lucide-react";

function defaultTra() {
  const end = new Date(hotelNow() + "Z");
  end.setUTCHours(36, 0);
  return end.toISOString().slice(0, 16);
}

export default function DatPhongTaiQuayPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [phongList, setPhongList] = useState<Phong[]>([]);
  const [loadingPhong, setLoadingPhong] = useState(true);

  const [maPhong, setMaPhong] = useState<number>(Number(searchParams.get("maPhong")) || 0);
  const [hinhThucThue, setHinhThucThue] = useState<HinhThucThue>("THEO_NGAY");
  const [ngayGioNhan, setNgayGioNhan] = useState(hotelNow());
  const [ngayGioTra, setNgayGioTra] = useState(defaultTra());
  const [hoTenKhach, setHoTenKhach] = useState("");
  const [soDienThoaiKhach, setSoDienThoaiKhach] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [checkInNgay, setCheckInNgay] = useState(true);

  const [checking, setChecking] = useState(false);
  const [conTrong, setConTrong] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadPhong() {
    setLoadingPhong(true);
    try {
      const ds = await listPhongSoDo();
      const avail = ds.filter((p) => p.trangThai === "TRONG");
      setPhongList(avail);
      const paramId = Number(searchParams.get("maPhong"));
      if (paramId && avail.some((p) => p.maPhong === paramId)) {
        setMaPhong(paramId);
      } else if (paramId) {
        setMaPhong(0);
        setError("Phòng đã chọn không còn trống. Vui lòng chọn phòng khác.");
      } else if (avail.length > 0 && !maPhong) {
        setMaPhong(avail[0].maPhong);
      }
    } catch {
      setError("Không tải được danh sách phòng. Vui lòng thử lại.");
    } finally {
      setLoadingPhong(false);
    }
  }

  useEffect(() => {
    loadPhong();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRoom = useMemo(
    () => phongList.find((p) => p.maPhong === maPhong) || null,
    [phongList, maPhong]
  );

  const estimate = useMemo(() => {
    if (!selectedRoom) return { units: 0, unitLabel: "ngày", total: 0 };
    const ms = Date.parse(ngayGioTra + "Z") - Date.parse(ngayGioNhan + "Z");
    if (!Number.isFinite(ms) || ms <= 0) return { units: 0, unitLabel: hinhThucThue === "THEO_GIO" ? "giờ" : "ngày", total: 0 };
    if (hinhThucThue === "THEO_GIO") {
      const hours = Math.max(1, Math.ceil(ms / 3_600_000));
      return { units: hours, unitLabel: "giờ", total: hours * selectedRoom.loaiPhong.giaTheoGio };
    }
    const days = Math.max(1, Math.ceil(ms / 86_400_000));
    return { units: days, unitLabel: "ngày", total: days * selectedRoom.loaiPhong.giaTheoNgay };
  }, [selectedRoom, ngayGioNhan, ngayGioTra, hinhThucThue]);

  async function handleCheckAvailability() {
    if (!selectedRoom) return;
    setChecking(true);
    setConTrong(null);
    setError(null);
    try {
      const ok = await kiemTraPhongConTrong(maPhong, checkInNgay ? hotelNow() : ngayGioNhan, ngayGioTra);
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

    if (!selectedRoom) {
      setError("Vui lòng chọn phòng.");
      return;
    }
    const start = checkInNgay ? hotelNow() : ngayGioNhan;
    if (start < hotelNow()) {
      setError("Giờ nhận phòng đã qua. Vui lòng chọn lại.");
      return;
    }
    if (ngayGioTra <= start) {
      setError("Ngày giờ trả phải sau ngày giờ nhận.");
      return;
    }

    setSaving(true);
    try {
      const res = await datPhongTaiQuay({
        maPhong,
        hinhThucThue,
        ngayGioNhanDuKien: start + ":00",
        ngayGioTraDuKien: ngayGioTra.length === 16 ? `${ngayGioTra}:00` : ngayGioTra,
        hoTenKhach: hoTenKhach.trim(),
        soDienThoaiKhach: soDienThoaiKhach.trim(),
        ghiChu: ghiChu.trim() || undefined,
        checkInNgay,
      });
      showToast(
        checkInNgay
          ? `Đã nhận phòng P.${res.phong.soPhong} cho khách ${hoTenKhach}!`
          : `Đã giữ phòng P.${res.phong.soPhong} cho khách ${hoTenKhach}!`
      );
      navigate("/le-tan/nghiep-vu");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đặt phòng thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="Đặt phòng tại quầy"
      subtitle="Tiếp nhận khách vãng lai trực tiếp tại sảnh, hỗ trợ giao phòng Check-in ngay 1 bước"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 card-surface p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Họ tên khách hàng *</label>
              <input
                className="input-field"
                placeholder="Nguyễn Văn A"
                value={hoTenKhach}
                onChange={(e) => setHoTenKhach(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Số điện thoại liên hệ *</label>
              <input
                className="input-field"
                placeholder="0912345678"
                value={soDienThoaiKhach}
                onChange={(e) => setSoDienThoaiKhach(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Chọn phòng trống *</label>
              <select
                className="input-field font-medium"
                disabled={checking} value={maPhong}
                onChange={(e) => {
                  setMaPhong(Number(e.target.value));
                  setConTrong(null);
                }}
                required
              >
                <option value={0} disabled>
                  {loadingPhong ? "Đang tải phòng..." : "-- Chọn phòng sẵn sàng --"}
                </option>
                {phongList.map((p) => (
                  <option key={p.maPhong} value={p.maPhong}>
                    Phòng {p.soPhong} — {p.loaiPhong.tenLoaiPhong} (Tầng {p.tang ?? "-"})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Hình thức thuê</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setHinhThucThue("THEO_NGAY")}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition-all ${
                    hinhThucThue === "THEO_NGAY"
                      ? "bg-navy text-white border-navy"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  Theo ngày đêm
                </button>
                <button
                  type="button"
                  onClick={() => setHinhThucThue("THEO_GIO")}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition-all ${
                    hinhThucThue === "THEO_GIO"
                      ? "bg-navy text-white border-navy"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  Theo giờ
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Thời gian nhận phòng</label>
              <input
                type="datetime-local"
                className="input-field"
                disabled={checkInNgay || checking} value={ngayGioNhan}
                onChange={(e) => {
                  setNgayGioNhan(e.target.value);
                  setConTrong(null);
                }}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Thời gian trả dự kiến</label>
              <input
                type="datetime-local"
                className="input-field"
                disabled={checking} value={ngayGioTra}
                onChange={(e) => {
                  setNgayGioTra(e.target.value);
                  setConTrong(null);
                }}
                required
              />
            </div>
          </div>

          {/* Instant Check-in Option */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checkInNgay}
                disabled={checking}
                onChange={(e) => {
                  setCheckInNgay(e.target.checked);
                  if (e.target.checked) setNgayGioNhan(hotelNow());
                  setConTrong(null);
                }}
                className="mt-1 w-4 h-4 accent-navy rounded"
              />
              <div>
                <span className="text-sm font-semibold text-navy block">
                  Nhận phòng ngay
                </span>
                <span className="text-xs text-slate-500">
                  {checkInNgay ? "Giờ nhận được ghi khi giao phòng." : "Chỉ giữ chỗ. Khách sẽ nhận phòng sau."}
                </span>
              </div>
            </label>

            <button
              type="button"
              onClick={handleCheckAvailability}
              disabled={!selectedRoom || checking || !ngayGioNhan || !ngayGioTra}
              className="btn-secondary text-xs py-2 shrink-0"
            >
              {checking ? <Loader2 className="animate-spin" size={14} /> : <CalendarCheck size={14} />}
              Kiểm tra lịch trống
            </button>
          </div>

          {conTrong === true && (
            <p className="text-emerald-700 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 size={15} /> Phòng hoàn toàn trống trong khung giờ đã chọn.
            </p>
          )}
          {conTrong === false && (
            <p className="text-red-600 text-xs font-semibold flex items-center gap-1.5">
              <AlertCircle size={15} /> Phòng đã có lịch đặt trùng trong khung giờ này.
            </p>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Ghi chú thêm (CCCD, biển số xe, yêu cầu...)</label>
            <textarea
              className="input-field min-h-[76px]"
              placeholder="Ví dụ: CCCD 079..., khách thêm gối..."
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </div>

          <button type="submit" disabled={saving || checking || conTrong === false || !selectedRoom} className="btn-primary w-full py-3">
            {saving ? <Loader2 className="animate-spin" size={16} /> : <KeyRound size={16} />}
            {checkInNgay ? "Hoàn tất Đặt & Check-in giao phòng" : "Xác nhận Đặt giữ phòng"}
          </button>
        </form>

        {/* Live Summary Card */}
        <div className="lg:col-span-4 card-surface p-6 space-y-4 sticky top-24">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-gold/15 text-gold-hover flex items-center justify-center">
              <Calculator size={17} />
            </div>
            <h3 className="text-base font-bold text-navy">Tạm tính chi phí</h3>
          </div>

          {selectedRoom ? (
            <div className="space-y-3 text-sm">
              <div className="p-3.5 rounded-xl bg-navy text-white">
                <p className="text-xs text-gold font-semibold">{selectedRoom.loaiPhong.tenLoaiPhong}</p>
                <p className="text-xl font-bold mt-0.5">Phòng {selectedRoom.soPhong}</p>
                <p className="text-xs text-white/70 mt-1">
                  Tầng {selectedRoom.tang ?? "—"} • Tối đa {selectedRoom.loaiPhong.sucChua ?? 2} khách
                </p>
              </div>

              <div className="space-y-2 pt-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Đơn giá ({hinhThucThue === "THEO_GIO" ? "theo giờ" : "theo ngày"}):</span>
                  <strong className="text-slate-800">
                    {formatVND(
                      hinhThucThue === "THEO_GIO"
                        ? selectedRoom.loaiPhong.giaTheoGio
                        : selectedRoom.loaiPhong.giaTheoNgay
                    )}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Thời lượng dự kiến:</span>
                  <strong className="text-slate-800">
                    {estimate.units} {estimate.unitLabel}
                  </strong>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-slate-200 text-base font-bold text-navy">
                  <span>Tạm tính tiền phòng:</span>
                  <span className="text-emerald-700">{formatVND(estimate.total)}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                * Khi Check-out hệ thống sẽ tự động tính theo thời gian lưu trú thực tế cộng dịch vụ phát sinh và thuế GTGT (10%).
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-6 text-center">
              {phongList.length === 0
                ? "Hiện chưa có phòng nào ở trạng thái Trống. Hãy kiểm tra mục Sơ đồ phòng."
                : "Vui lòng chọn một phòng trống để xem tạm tính."}
            </p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
