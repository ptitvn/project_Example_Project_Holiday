import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import FolioModal, { formatVND } from "../../components/FolioModal";
import { useToast } from "../../components/Toast";
import { ApiClientError } from "../../api/client";
import {
  checkInBooking,
  confirmCheckOut,
  doiPhong,
  getCheckOutSummary,
  getHoaDonChiTietTheoDatPhong,
  giaHanLuuTru,
  kiemTraMaKhuyenMai,
  listAllDatPhong,
  listDichVuChoLeTan,
  listDichVuDaDung,
  listKhuyenMaiActive,
  listPhongSoDo,
  themDichVuPhong,
  xoaDichVuDaDung,
} from "../../api/leTanApi";
import type {
  CheckOutSummary,
  DatPhongDichVuItem,
  DatPhongResponse,
  DichVu,
  HoaDon,
  KhuyenMai,
  Phong,
} from "../../types/auth";
import {
  ArrowLeftRight,
  Banknote,
  CalendarPlus,
  CreditCard,
  FileText,
  HandPlatter,
  KeyRound,
  Loader2,
  LogOut,
  Phone,
  Plus,
  Receipt,
  Search,
  TicketPercent,
  Trash2,
} from "lucide-react";

type TabType = "IN_HOUSE" | "ARRIVALS" | "HISTORY";

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CheckInOutPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabType>("IN_HOUSE");
  const [searchTerm, setSearchTerm] = useState("");

  // Modals state
  const [checkInTarget, setCheckInTarget] = useState<DatPhongResponse | null>(null);
  const [serviceTarget, setServiceTarget] = useState<DatPhongResponse | null>(null);
  const [moveTarget, setMoveTarget] = useState<DatPhongResponse | null>(null);
  const [extendTarget, setExtendTarget] = useState<DatPhongResponse | null>(null);
  const [checkOutTarget, setCheckOutTarget] = useState<DatPhongResponse | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<HoaDon | null>(null);

  async function loadBookings() {
    setLoading(true);
    try {
      const data = await listAllDatPhong();
      setBookings(data);

      const focusId = Number(searchParams.get("maDatPhong"));
      if (focusId) {
        const found = data.find((b) => b.maDatPhong === focusId);
        if (found) {
          setSearchTerm(found.phong.soPhong);
          if (found.trangThai === "DA_XAC_NHAN") setTab("ARRIVALS");
          else if (found.trangThai === "DA_CHECKIN") setTab("IN_HOUSE");
          else if (found.trangThai === "DA_CHECKOUT") setTab("HISTORY");
        }
        setSearchParams({}, { replace: true });
      } else {
        // Neu chua co khach dang luu tru nhung co khach sap den -> tu chuyen qua tab Nhan phong
        const inHouseCount = data.filter((b) => b.trangThai === "DA_CHECKIN").length;
        const arrivalCount = data.filter((b) => b.trangThai === "DA_XAC_NHAN").length;
        if (inHouseCount === 0 && arrivalCount > 0) {
          setTab("ARRIVALS");
        }
      }
    } catch {
      showToast("Không tải được danh sách nghiệp vụ.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(
    () => ({
      IN_HOUSE: bookings.filter((b) => b.trangThai === "DA_CHECKIN").length,
      ARRIVALS: bookings.filter((b) => b.trangThai === "DA_XAC_NHAN").length,
      HISTORY: bookings.filter((b) => b.trangThai === "DA_CHECKOUT").length,
    }),
    [bookings]
  );

  const filtered = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      if (tab === "IN_HOUSE" && b.trangThai !== "DA_CHECKIN") return false;
      if (tab === "ARRIVALS" && b.trangThai !== "DA_XAC_NHAN") return false;
      if (tab === "HISTORY" && b.trangThai !== "DA_CHECKOUT") return false;

      if (!kw) return true;
      return (
        b.tenKhach.toLowerCase().includes(kw) ||
        b.soDienThoaiKhach.includes(kw) ||
        b.phong.soPhong.toLowerCase().includes(kw) ||
        String(b.maDatPhong).includes(kw)
      );
    });
  }, [bookings, tab, searchTerm]);

  async function handleViewPastInvoice(maDatPhong: number) {
    try {
      const hd = await getHoaDonChiTietTheoDatPhong(maDatPhong);
      setInvoiceModal(hd);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tìm thấy hoá đơn cho đơn này.", "error");
    }
  }

  return (
    <DashboardLayout
      title="Check-in / Check-out & Dịch vụ phòng"
      subtitle="Quản lý khách đang lưu trú, gọi dịch vụ đi kèm, đổi phòng, gia hạn và quyết toán hoá đơn"
    >
      <div className="space-y-6">
        {/* Top Toolbar */}
        <div className="card-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTab("IN_HOUSE")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                tab === "IN_HOUSE"
                  ? "bg-navy text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Đang lưu trú
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${tab === "IN_HOUSE" ? "bg-gold text-navy font-bold" : "bg-white text-slate-700"}`}>
                {counts.IN_HOUSE}
              </span>
            </button>

            <button
              onClick={() => setTab("ARRIVALS")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                tab === "ARRIVALS"
                  ? "bg-navy text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Chờ nhận phòng (Check-in)
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${tab === "ARRIVALS" ? "bg-gold text-navy font-bold" : "bg-white text-slate-700"}`}>
                {counts.ARRIVALS}
              </span>
            </button>

            <button
              onClick={() => setTab("HISTORY")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                tab === "HISTORY"
                  ? "bg-navy text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Đã trả phòng
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${tab === "HISTORY" ? "bg-gold text-navy font-bold" : "bg-white text-slate-700"}`}>
                {counts.HISTORY}
              </span>
            </button>
          </div>

          <div className="relative w-full lg:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm số phòng, tên khách, SĐT..."
              className="input-field pl-9 py-2"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Cards List */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="animate-spin" size={32} />
            <p className="text-sm">Đang tải danh sách...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-surface py-16 text-center space-y-2">
            <p className="text-sm font-medium text-slate-500">
              {tab === "IN_HOUSE"
                ? "Hiện chưa có phòng nào đang có khách lưu trú."
                : tab === "ARRIVALS"
                ? "Không có đơn nào đang chờ nhận phòng (Lưu ý: đơn đặt online cần được duyệt tại mục Duyệt đơn trước)."
                : "Chưa có lịch sử trả phòng phù hợp."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((b) => (
              <div key={b.maDatPhong} className="card-surface p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-1.5 ${
                          b.trangThai === "DA_CHECKIN"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : b.trangThai === "DA_XAC_NHAN"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {b.trangThai === "DA_CHECKIN"
                          ? "Đang lưu trú"
                          : b.trangThai === "DA_XAC_NHAN"
                          ? "Sẵn sàng Check-in"
                          : "Đã Check-out"}
                      </span>
                      <h3 className="text-lg font-bold text-navy leading-snug">{b.tenKhach}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <Phone size={12} /> {b.soDienThoaiKhach} • Mã #{b.maDatPhong}
                      </p>
                    </div>

                    <div className="px-3 py-2 rounded-xl bg-navy text-white text-center shrink-0">
                      <span className="text-[10px] text-gold block leading-none">Phòng</span>
                      <span className="text-lg font-bold leading-tight">{b.phong.soPhong}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Hạng phòng:</span>
                      <strong className="text-navy">{b.phong.loaiPhong.tenLoaiPhong}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Hình thức:</span>
                      <span className="font-medium text-slate-700">
                        {b.hinhThucThue === "THEO_GIO" ? "Thuê theo giờ" : "Thuê theo ngày"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Nhận dự kiến:</span>
                      <span className="font-medium text-slate-700">
                        {new Date(b.ngayGioNhanDuKien).toLocaleString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Trả dự kiến:</span>
                      <span className="font-medium text-slate-700">
                        {new Date(b.ngayGioTraDuKien).toLocaleString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {b.ghiChu && (
                      <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/70 truncate" title={b.ghiChu}>
                        Ghi chú: {b.ghiChu}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions by Tab */}
                {b.trangThai === "DA_CHECKIN" && (
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setServiceTarget(b)}
                        className="btn-secondary py-2 px-2 text-xs"
                        title="Ghi nhận dịch vụ ăn uống, giặt ủi, mini-bar..."
                      >
                        <HandPlatter size={14} className="text-gold-hover" /> Dịch vụ
                      </button>
                      <button
                        onClick={() => setMoveTarget(b)}
                        className="btn-secondary py-2 px-2 text-xs"
                        title="Chuyển khách sang phòng trống khác"
                      >
                        <ArrowLeftRight size={14} className="text-blue-600" /> Đổi phòng
                      </button>
                      <button
                        onClick={() => setExtendTarget(b)}
                        className="btn-secondary py-2 px-2 text-xs"
                        title="Gia hạn thêm giờ hoặc ngày ở"
                      >
                        <CalendarPlus size={14} className="text-emerald-600" /> Gia hạn
                      </button>
                    </div>
                    <button
                      onClick={() => setCheckOutTarget(b)}
                      className="btn-primary w-full py-2.5"
                    >
                      <LogOut size={15} /> Quyết toán & Check-out
                    </button>
                  </div>
                )}

                {b.trangThai === "DA_XAC_NHAN" && (
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => setMoveTarget(b)}
                      className="btn-secondary py-2.5 px-3 text-xs"
                      title="Đổi sang phòng khác trước khi nhận"
                    >
                      <ArrowLeftRight size={14} /> Đổi phòng
                    </button>
                    <button
                      onClick={() => setCheckInTarget(b)}
                      className="btn-primary flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <KeyRound size={15} /> Nhận phòng (Check-in)
                    </button>
                  </div>
                )}

                {b.trangThai === "DA_CHECKOUT" && (
                  <button
                    onClick={() => handleViewPastInvoice(b.maDatPhong)}
                    className="btn-secondary w-full py-2.5 text-xs"
                  >
                    <Receipt size={15} className="text-navy" /> Xem & In lại Hoá đơn
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1. Check-in Confirmation Modal */}
      {checkInTarget && (
        <CheckInConfirmModal
          booking={checkInTarget}
          onClose={() => setCheckInTarget(null)}
          onDone={() => {
            setCheckInTarget(null);
            setTab("IN_HOUSE");
            loadBookings();
          }}
        />
      )}

      {/* 2. Room Service Modal */}
      {serviceTarget && (
        <RoomServiceModal
          booking={serviceTarget}
          onClose={() => setServiceTarget(null)}
        />
      )}

      {/* 3. Room Move Modal */}
      {moveTarget && (
        <RoomMoveModal
          booking={moveTarget}
          onClose={() => setMoveTarget(null)}
          onDone={() => {
            setMoveTarget(null);
            loadBookings();
          }}
        />
      )}

      {/* 4. Extend Stay Modal */}
      {extendTarget && (
        <ExtendStayModal
          booking={extendTarget}
          onClose={() => setExtendTarget(null)}
          onDone={() => {
            setExtendTarget(null);
            loadBookings();
          }}
        />
      )}

      {/* 5. Check-out & Promo Payment Modal */}
      {checkOutTarget && (
        <CheckOutPaymentModal
          booking={checkOutTarget}
          onClose={() => setCheckOutTarget(null)}
          onCompleted={(hd) => {
            setCheckOutTarget(null);
            setInvoiceModal(hd);
            loadBookings();
          }}
        />
      )}

      {/* 6. Printable Folio */}
      {invoiceModal && (
        <FolioModal invoice={invoiceModal} onClose={() => setInvoiceModal(null)} />
      )}
    </DashboardLayout>
  );
}

/* ============================================================================
 * SUB-MODALS
 * ========================================================================== */

function CheckInConfirmModal({
  booking,
  onClose,
  onDone,
}: {
  booking: DatPhongResponse;
  onClose: () => void;
  onDone: () => void;
}) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  async function handleConfirm() {
    setSaving(true);
    try {
      await checkInBooking(booking.maDatPhong);
      showToast(`Đã Check-in phòng ${booking.phong.soPhong} cho khách ${booking.tenKhach}!`);
      onDone();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Lỗi khi Check-in.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Nhận phòng P.${booking.phong.soPhong}`}
      subtitle={`Mã đặt phòng #${booking.maDatPhong}`}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Khách hàng:</span>
            <strong className="text-navy">{booking.tenKhach}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Điện thoại:</span>
            <span className="font-medium">{booking.soDienThoaiKhach}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Hạng phòng:</span>
            <span className="font-medium">{booking.phong.loaiPhong.tenLoaiPhong}</span>
          </div>
        </div>

        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
          Lưu ý lễ tân: Kiểm tra giấy tờ tuỳ thân (CCCD/Hộ chiếu) và giao thẻ từ phòng <strong>{booking.phong.soPhong}</strong> cho khách. Thời gian tính tiền thực tế bắt đầu từ lúc bấm xác nhận.
        </p>

        <div className="flex justify-end gap-2.5 pt-2">
          <button onClick={onClose} className="btn-secondary">
            Đóng
          </button>
          <button disabled={saving} onClick={handleConfirm} className="btn-primary bg-emerald-600 hover:bg-emerald-700">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
            Xác nhận Check-in
          </button>
        </div>
      </div>
    </Modal>
  );
}

function RoomServiceModal({ booking, onClose }: { booking: DatPhongResponse; onClose: () => void }) {
  const { showToast } = useToast();
  const [catalog, setCatalog] = useState<DichVu[]>([]);
  const [used, setUsed] = useState<DatPhongDichVuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [maDV, setMaDV] = useState<number>(0);
  const [soLuong, setSoLuong] = useState<number>(1);
  const [adding, setAdding] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [cat, items] = await Promise.all([
        listDichVuChoLeTan(),
        listDichVuDaDung(booking.maDatPhong),
      ]);
      setCatalog(cat);
      setUsed(items);
      if (cat.length > 0 && !maDV) setMaDV(cat[0].maDV);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tải được danh mục dịch vụ.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!maDV || soLuong < 1) return;
    setAdding(true);
    try {
      await themDichVuPhong(booking.maDatPhong, maDV, soLuong);
      showToast("Đã thêm dịch vụ vào phòng!");
      setSoLuong(1);
      setUsed(await listDichVuDaDung(booking.maDatPhong));
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể thêm dịch vụ.", "error");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(maDPDV: number) {
    try {
      await xoaDichVuDaDung(booking.maDatPhong, maDPDV);
      showToast("Đã xoá dịch vụ khỏi phòng.");
      setUsed((prev) => prev.filter((x) => x.maDPDV !== maDPDV));
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xoá dịch vụ.", "error");
    }
  }

  const tongDichVu = used.reduce((sum, x) => sum + x.thanhTien, 0);

  return (
    <Modal
      title={`Dịch vụ phòng P.${booking.phong.soPhong}`}
      subtitle={`Khách lưu trú: ${booking.tenKhach}`}
      maxWidth="xl"
      onClose={onClose}
    >
      {loading ? (
        <div className="py-10 flex justify-center text-slate-400">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : (
        <div className="space-y-5">
          <form onSubmit={handleAdd} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="block text-xs font-semibold text-slate-700">Ghi nhận dịch vụ mới</label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                className="input-field flex-1"
                value={maDV}
                onChange={(e) => setMaDV(Number(e.target.value))}
              >
                {catalog.map((dv) => (
                  <option key={dv.maDV} value={dv.maDV}>
                    {dv.tenDichVu} — {formatVND(dv.donGia)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={99}
                className="input-field sm:w-24 text-center font-semibold"
                value={soLuong}
                onChange={(e) => setSoLuong(Math.max(1, Number(e.target.value)))}
              />
              <button type="submit" disabled={adding || catalog.length === 0} className="btn-primary shrink-0">
                {adding ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                Thêm
              </button>
            </div>
          </form>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Dịch vụ đã sử dụng ({used.length})
              </h5>
              <span className="text-sm font-bold text-navy">Tổng: {formatVND(tongDichVu)}</span>
            </div>

            {used.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-slate-200 rounded-xl">
                Phòng này chưa sử dụng dịch vụ đi kèm nào.
              </p>
            ) : (
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {used.map((item) => (
                  <div key={item.maDPDV} className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-800">{item.tenDichVu}</p>
                      <p className="text-xs text-slate-500">
                        {formatVND(item.donGia)} × {item.soLuong}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-navy">{formatVND(item.thanhTien)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.maDPDV)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xoá dòng này"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

function RoomMoveModal({
  booking,
  onClose,
  onDone,
}: {
  booking: DatPhongResponse;
  onClose: () => void;
  onDone: () => void;
}) {
  const { showToast } = useToast();
  const [rooms, setRooms] = useState<Phong[]>([]);
  const [maPhongMoi, setMaPhongMoi] = useState<number>(0);
  const [lyDo, setLyDo] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listPhongSoDo()
      .then((ds) => {
        const avail = ds.filter((p) => p.trangThai === "TRONG" && p.maPhong !== booking.phong.maPhong);
        setRooms(avail);
        if (avail.length > 0) setMaPhongMoi(avail[0].maPhong);
      })
      .finally(() => setLoading(false));
  }, [booking.phong.maPhong]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!maPhongMoi) return;
    setSaving(true);
    try {
      const updated = await doiPhong(booking.maDatPhong, { maPhongMoi, lyDo: lyDo.trim() || undefined });
      showToast(`Đã chuyển khách sang phòng P.${updated.phong.soPhong}!`);
      onDone();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Đổi phòng thất bại.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Đổi phòng cho khách ${booking.tenKhach}`}
      subtitle={`Phòng hiện tại: P.${booking.phong.soPhong} (${booking.phong.loaiPhong.tenLoaiPhong})`}
      onClose={onClose}
    >
      {loading ? (
        <div className="py-8 flex justify-center text-slate-400">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : rooms.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center">Hiện không còn phòng trống nào để chuyển sang.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Chọn phòng mới (đang Trống) *</label>
            <select
              className="input-field font-medium"
              value={maPhongMoi}
              onChange={(e) => setMaPhongMoi(Number(e.target.value))}
            >
              {rooms.map((r) => (
                <option key={r.maPhong} value={r.maPhong}>
                  P.{r.soPhong} — {r.loaiPhong.tenLoaiPhong} ({formatVND(r.loaiPhong.giaTheoNgay)}/ngày)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Lý do đổi phòng</label>
            <input
              className="input-field"
              placeholder="Vd: Khách nâng hạng VIP / Bảo trì điều hoà..."
              value={lyDo}
              onChange={(e) => setLyDo(e.target.value)}
            />
          </div>

          <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
            Nếu khách đang lưu trú, phòng cũ P.{booking.phong.soPhong} sẽ tự động chuyển sang <strong>Đang dọn</strong>.
          </p>

          <div className="flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">
              Huỷ
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={15} className="animate-spin" /> : <ArrowLeftRight size={15} />}
              Xác nhận Đổi phòng
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function ExtendStayModal({
  booking,
  onClose,
  onDone,
}: {
  booking: DatPhongResponse;
  onClose: () => void;
  onDone: () => void;
}) {
  const { showToast } = useToast();
  const [ngayGioTraMoi, setNgayGioTraMoi] = useState(() => {
    const d = new Date(booking.ngayGioTraDuKien);
    d.setDate(d.getDate() + 1);
    return toLocalInput(d.toISOString());
  });
  const [ghiChuThem, setGhiChuThem] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await giaHanLuuTru(booking.maDatPhong, {
        ngayGioTraMoi: ngayGioTraMoi.length === 16 ? `${ngayGioTraMoi}:00` : ngayGioTraMoi,
        ghiChuThem: ghiChuThem.trim() || undefined,
      });
      showToast("Đã gia hạn thời gian lưu trú thành công!");
      onDone();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Gia hạn thất bại (có thể trùng lịch khách sau).", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Gia hạn lưu trú — P.${booking.phong.soPhong}`}
      subtitle={`Trả phòng dự kiến hiện tại: ${new Date(booking.ngayGioTraDuKien).toLocaleString("vi-VN")}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Ngày giờ trả phòng mới *</label>
          <input
            type="datetime-local"
            className="input-field"
            value={ngayGioTraMoi}
            onChange={(e) => setNgayGioTraMoi(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Ghi chú gia hạn</label>
          <input
            className="input-field"
            placeholder="Vd: Khách báo ở thêm 1 đêm..."
            value={ghiChuThem}
            onChange={(e) => setGhiChuThem(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Huỷ
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <CalendarPlus size={15} />}
            Lưu gia hạn
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CheckOutPaymentModal({
  booking,
  onClose,
  onCompleted,
}: {
  booking: DatPhongResponse;
  onClose: () => void;
  onCompleted: (hd: HoaDon) => void;
}) {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<CheckOutSummary | null>(null);
  const [usedServices, setUsedServices] = useState<DatPhongDichVuItem[]>([]);
  const [promos, setPromos] = useState<KhuyenMai[]>([]);
  const [loading, setLoading] = useState(true);

  const [promoCode, setPromoCode] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [appliedPromoLabel, setAppliedPromoLabel] = useState<string | null>(null);

  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"TIEN_MAT" | "CHUYEN_KHOAN" | "THE">("TIEN_MAT");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      getCheckOutSummary(booking.maDatPhong),
      listDichVuDaDung(booking.maDatPhong),
      listKhuyenMaiActive().catch(() => []),
    ])
      .then(([sum, svcs, kms]) => {
        setSummary(sum);
        setUsedServices(svcs);
        setPromos(kms);
      })
      .catch((err) => {
        showToast(err instanceof ApiClientError ? err.message : "Không tải được dữ liệu quyết toán.", "error");
        onClose();
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking.maDatPhong]);

  async function handleApplyPromo(codeToApply?: string) {
    const code = (codeToApply ?? promoCode).trim();
    if (!code || !summary) return;
    setApplyingPromo(true);
    try {
      const res = await kiemTraMaKhuyenMai(code, summary.tongTien);
      setPromoCode(res.maCode);
      setDiscount(res.soTienGiam);
      setAppliedPromoLabel(`${res.maCode} — ${res.tenChuongTrinh}`);
      showToast(`Đã áp mã ${res.maCode}: giảm ${formatVND(res.soTienGiam)}!`);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Mã khuyến mãi không hợp lệ.", "error");
    } finally {
      setApplyingPromo(false);
    }
  }

  async function handleConfirm() {
    setSubmitting(true);
    try {
      const hd = await confirmCheckOut(booking.maDatPhong, {
        hinhThucThanhToan: paymentMethod,
        giamGia: Math.max(0, discount),
      });
      showToast(`Check-out phòng ${booking.phong.soPhong} thành công!`);
      onCompleted(hd);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Lỗi khi quyết toán Check-out.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  const finalTotal = summary ? Math.max(0, summary.tongTien - Math.max(0, discount)) : 0;

  return (
    <Modal
      title={`Quyết toán & Check-out — P.${booking.phong.soPhong}`}
      subtitle={`Khách hàng: ${booking.tenKhach} (${booking.soDienThoaiKhach})`}
      maxWidth="xl"
      onClose={onClose}
    >
      {loading || !summary ? (
        <div className="py-12 flex justify-center text-slate-400">
          <Loader2 className="animate-spin" size={26} />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Breakdown */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Tiền phòng thực tế:</span>
              <strong className="text-slate-800">{formatVND(summary.tienPhong)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Tiền dịch vụ ({usedServices.length} mục):</span>
              <strong className="text-slate-800">{formatVND(summary.tienDichVu)}</strong>
            </div>
            {usedServices.length > 0 && (
              <div className="pl-3 border-l-2 border-slate-200 space-y-1 text-xs text-slate-500">
                {usedServices.map((s) => (
                  <div key={s.maDPDV} className="flex justify-between">
                    <span>
                      {s.tenDichVu} × {s.soLuong}
                    </span>
                    <span>{formatVND(s.thanhTien)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600">Thuế GTGT (10%):</span>
              <strong className="text-slate-800">{formatVND(summary.thue)}</strong>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Giảm giá / Khuyến mãi:</span>
                <strong>-{formatVND(discount)}</strong>
              </div>
            )}
            <div className="flex justify-between items-center pt-2.5 border-t border-slate-200 text-base font-bold text-navy">
              <span>Tổng cộng cần thu:</span>
              <span className="text-xl text-emerald-700">{formatVND(finalTotal)}</span>
            </div>
          </div>

          {/* Promo Code */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Mã khuyến mãi / Voucher</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <TicketPercent size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-hover" />
                <input
                  type="text"
                  placeholder="Nhập mã (vd: WELCOME10, ROYALVIP15)..."
                  className="input-field pl-9 uppercase"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                />
              </div>
              <button
                type="button"
                disabled={applyingPromo || !promoCode.trim()}
                onClick={() => handleApplyPromo()}
                className="btn-secondary shrink-0"
              >
                {applyingPromo ? <Loader2 size={14} className="animate-spin" /> : "Áp dụng"}
              </button>
            </div>

            {promos.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {promos.map((km) => (
                  <button
                    key={km.maKM}
                    type="button"
                    onClick={() => handleApplyPromo(km.maCode)}
                    className="px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] font-semibold text-amber-900 transition-colors"
                    title={km.tenChuongTrinh}
                  >
                    {km.maCode} ({km.loaiGiam === "PHAN_TRAM" ? `-${km.giaTri}%` : `-${formatVND(km.giaTri)}`})
                  </button>
                ))}
              </div>
            )}
            {appliedPromoLabel && (
              <p className="text-xs text-emerald-700 font-medium">Đang áp dụng: {appliedPromoLabel}</p>
            )}
          </div>

          {/* Manual Discount + Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Số tiền giảm giá (VNĐ)</label>
              <input
                type="number"
                min={0}
                className="input-field font-semibold"
                value={discount}
                onChange={(e) => {
                  setDiscount(Math.max(0, Number(e.target.value)));
                  setAppliedPromoLabel(null);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Phương thức thanh toán</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("TIEN_MAT")}
                  className={`py-2 px-2 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 ${
                    paymentMethod === "TIEN_MAT"
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  <Banknote size={15} /> Tiền mặt
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CHUYEN_KHOAN")}
                  className={`py-2 px-2 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 ${
                    paymentMethod === "CHUYEN_KHOAN"
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  <FileText size={15} /> CK QR
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("THE")}
                  className={`py-2 px-2 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 ${
                    paymentMethod === "THE"
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  <CreditCard size={15} /> Thẻ
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="btn-secondary">
              Đóng
            </button>
            <button type="button" disabled={submitting} onClick={handleConfirm} className="btn-primary px-6">
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Receipt size={16} />}
              Xác nhận Thanh toán & Xuất Hoá đơn
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
