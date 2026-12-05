import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { ApiClientError } from "../../api/client";
import {
  checkInBooking,
  chuyenTrangThaiBuongPhong,
  danhDauPhongDonXong,
  listAllDatPhong,
  listPhongSoDo,
  xacNhanDatPhong,
} from "../../api/leTanApi";
import type { DatPhongResponse, Phong, TrangThaiPhong } from "../../types/auth";
import {
  AlertCircle,
  BedDouble,
  Brush,
  CalendarPlus,
  CheckCircle2,
  Clock,
  KeyRound,
  Loader2,
  Phone,
  RefreshCw,
  Search,
  User,
  Users,
} from "lucide-react";

const STATUS_META: Record<
  TrangThaiPhong,
  { label: string; badge: string; card: string; dot: string }
> = {
  TRONG: {
    label: "Trống sẵn sàng",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    card: "bg-white border-emerald-300 hover:border-emerald-500",
    dot: "bg-emerald-500",
  },
  DA_DAT: {
    label: "Đã đặt trước",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
    card: "bg-blue-50/50 border-blue-300 hover:border-blue-500",
    dot: "bg-blue-500",
  },
  DANG_O: {
    label: "Đang có khách",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    card: "bg-rose-50/60 border-rose-300 hover:border-rose-500",
    dot: "bg-rose-500",
  },
  DANG_DON: {
    label: "Đang dọn phòng",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    card: "bg-amber-50/60 border-amber-300 hover:border-amber-500",
    dot: "bg-amber-500",
  },
};

export default function SoDoPhongPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [rooms, setRooms] = useState<Phong[]>([]);
  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TrangThaiPhong | "ALL">("ALL");
  const [selectedRoom, setSelectedRoom] = useState<Phong | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [phongData, datData] = await Promise.all([listPhongSoDo(), listAllDatPhong()]);
      setRooms(phongData);
      setBookings(datData);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được sơ đồ phòng.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Active booking mapped by room ID (prioritize DA_CHECKIN -> DA_XAC_NHAN -> CHO_XAC_NHAN)
  const activeBookingByRoom = useMemo(() => {
    const map = new Map<number, DatPhongResponse>();
    const activeStatuses = ["DA_CHECKIN", "DA_XAC_NHAN", "CHO_XAC_NHAN"];
    for (const status of activeStatuses) {
      for (const b of bookings) {
        if (b.trangThai === status && !map.has(b.phong.maPhong)) {
          map.set(b.phong.maPhong, b);
        }
      }
    }
    return map;
  }, [bookings]);

  const stats = useMemo(() => {
    const s = { ALL: rooms.length, TRONG: 0, DA_DAT: 0, DANG_O: 0, DANG_DON: 0 };
    rooms.forEach((p) => s[p.trangThai]++);
    return s;
  }, [rooms]);

  const filtered = useMemo(() => {
    return rooms.filter((p) => {
      if (statusFilter !== "ALL" && p.trangThai !== statusFilter) return false;
      if (search.trim()) {
        const kw = search.trim().toLowerCase();
        const activeBk = activeBookingByRoom.get(p.maPhong);
        const matchRoom = p.soPhong.toLowerCase().includes(kw) || p.loaiPhong.tenLoaiPhong.toLowerCase().includes(kw);
        const matchGuest = activeBk?.tenKhach.toLowerCase().includes(kw) || activeBk?.soDienThoaiKhach.includes(kw);
        if (!matchRoom && !matchGuest) return false;
      }
      return true;
    });
  }, [rooms, statusFilter, search, activeBookingByRoom]);

  const floors = useMemo(() => {
    const set = new Set<number>();
    filtered.forEach((p) => set.add(p.tang ?? 0));
    return Array.from(set).sort((a, b) => a - b);
  }, [filtered]);

  async function handleQuickCleanDone(maPhong: number) {
    setActionLoading(true);
    try {
      await danhDauPhongDonXong(maPhong);
      showToast("Phòng đã dọn xong và sẵn sàng đón khách!");
      setSelectedRoom(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Cập nhật thất bại.", "error");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleMarkCleaning(maPhong: number) {
    setActionLoading(true);
    try {
      await chuyenTrangThaiBuongPhong(maPhong, "DANG_DON");
      showToast("Đã chuyển phòng sang trạng thái Đang dọn.");
      setSelectedRoom(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể đổi trạng thái.", "error");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleQuickConfirm(maDatPhong: number) {
    setActionLoading(true);
    try {
      await xacNhanDatPhong(maDatPhong);
      showToast("Đã xác nhận đơn đặt phòng!");
      setSelectedRoom(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xác nhận đơn.", "error");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleQuickCheckIn(maDatPhong: number) {
    setActionLoading(true);
    try {
      await checkInBooking(maDatPhong);
      showToast("Check-in thành công! Khách đã nhận phòng.");
      setSelectedRoom(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể Check-in.", "error");
    } finally {
      setActionLoading(false);
    }
  }

  const selectedBooking = selectedRoom ? activeBookingByRoom.get(selectedRoom.maPhong) : undefined;

  return (
    <DashboardLayout
      title="Sơ đồ phòng trực quan"
      subtitle="Bấm vào bất kỳ phòng nào để xem khách đang ở, nhận/trả phòng hoặc điều phối dọn dẹp"
    >
      <div className="space-y-6">
        {/* Status Filter Pills + Search */}
        <div className="card-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setStatusFilter("ALL")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                statusFilter === "ALL"
                  ? "bg-navy text-white border-navy"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              Tất cả ({stats.ALL})
            </button>
            {(Object.keys(STATUS_META) as TrangThaiPhong[]).map((key) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                  statusFilter === key
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${STATUS_META[key].dot}`} />
                {STATUS_META[key].label} ({stats[key]})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm số phòng, hạng phòng, tên khách..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 py-2"
              />
            </div>
            <button onClick={load} className="btn-secondary py-2 px-3" title="Làm mới sơ đồ">
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2.5">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="animate-spin" size={32} />
            <p className="text-sm font-medium">Đang tải sơ đồ phòng...</p>
          </div>
        ) : floors.length === 0 ? (
          <div className="card-surface py-16 text-center text-slate-400 text-sm">
            Không tìm thấy phòng nào phù hợp với bộ lọc.
          </div>
        ) : (
          <div className="space-y-6">
            {floors.map((tang) => {
              const roomsOnFloor = filtered.filter((p) => (p.tang ?? 0) === tang);
              return (
                <div key={tang} className="card-surface p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-navy text-gold font-bold text-xs flex items-center justify-center">
                        T{tang}
                      </span>
                      <h3 className="text-base font-bold text-navy">
                        {tang === 0 ? "Tầng trệt (Sảnh)" : `Tầng ${tang}`}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-slate-500">{roomsOnFloor.length} phòng</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {roomsOnFloor.map((room) => {
                      const meta = STATUS_META[room.trangThai];
                      const bk = activeBookingByRoom.get(room.maPhong);
                      return (
                        <div
                          key={room.maPhong}
                          onClick={() => setSelectedRoom(room)}
                          className={`rounded-xl border-2 p-4 transition-all cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between min-h-[148px] ${meta.card}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xl font-bold text-navy">P.{room.soPhong}</span>
                              <p className="text-xs font-medium text-slate-600 truncate">
                                {room.loaiPhong.tenLoaiPhong}
                              </p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${meta.badge}`}>
                              {meta.label}
                            </span>
                          </div>

                          <div className="pt-3 mt-3 border-t border-slate-200/70">
                            {room.trangThai === "TRONG" && (
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 flex items-center gap-1">
                                  <Users size={13} /> Tối đa {room.loaiPhong.sucChua ?? 2}
                                </span>
                                <span className="font-bold text-emerald-700">
                                  {formatVND(room.loaiPhong.giaTheoNgay)}/ngày
                                </span>
                              </div>
                            )}

                            {(room.trangThai === "DANG_O" || room.trangThai === "DA_DAT") && bk ? (
                              <div className="space-y-1 text-xs">
                                <p className="font-semibold text-navy truncate flex items-center gap-1.5">
                                  <User size={13} className="text-slate-500 shrink-0" />
                                  {bk.tenKhach}
                                </p>
                                <p className="text-slate-500 flex items-center gap-1.5">
                                  <Clock size={12} className="shrink-0" />
                                  Trả: {new Date(bk.ngayGioTraDuKien).toLocaleString("vi-VN", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                            ) : (room.trangThai === "DANG_O" || room.trangThai === "DA_DAT") ? (
                              <p className="text-xs text-slate-500">Bấm để xem chi tiết</p>
                            ) : null}

                            {room.trangThai === "DANG_DON" && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleQuickCleanDone(room.maPhong);
                                }}
                                className="w-full py-1.5 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <CheckCircle2 size={14} /> Đánh dấu Đã dọn xong
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Room Action Modal */}
      {selectedRoom && (
        <Modal
          title={`Phòng ${selectedRoom.soPhong} — ${selectedRoom.loaiPhong.tenLoaiPhong}`}
          subtitle={`Tầng ${selectedRoom.tang ?? "—"} • Sức chứa tối đa ${selectedRoom.loaiPhong.sucChua ?? 2} khách`}
          onClose={() => setSelectedRoom(null)}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs text-slate-500 block">Trạng thái hiện tại</span>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    STATUS_META[selectedRoom.trangThai].badge
                  }`}
                >
                  {STATUS_META[selectedRoom.trangThai].label}
                </span>
              </div>
              <div className="text-right text-xs space-y-0.5">
                <p className="text-slate-500">
                  Theo ngày: <strong className="text-navy">{formatVND(selectedRoom.loaiPhong.giaTheoNgay)}</strong>
                </p>
                <p className="text-slate-500">
                  Theo giờ: <strong className="text-navy">{formatVND(selectedRoom.loaiPhong.giaTheoGio)}</strong>
                </p>
              </div>
            </div>

            {selectedBooking && (
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-800">Thông tin khách đặt / lưu trú</span>
                  <span className="text-xs font-mono text-slate-500">Mã đơn #{selectedBooking.maDatPhong}</span>
                </div>
                <p className="font-bold text-navy text-base">{selectedBooking.tenKhach}</p>
                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Phone size={13} /> {selectedBooking.soDienThoaiKhach} •{" "}
                  {selectedBooking.hinhThucThue === "THEO_GIO" ? "Thuê theo giờ" : "Thuê theo ngày"}
                </p>
                <p className="text-xs text-slate-600">
                  Nhận: <strong>{new Date(selectedBooking.ngayGioNhanDuKien).toLocaleString("vi-VN")}</strong>
                  <br />
                  Trả dự kiến: <strong>{new Date(selectedBooking.ngayGioTraDuKien).toLocaleString("vi-VN")}</strong>
                </p>
              </div>
            )}

            {/* Context Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {selectedRoom.trangThai === "TRONG" && (
                <>
                  <button
                    onClick={() => navigate(`/le-tan/dat-phong-tai-quay?maPhong=${selectedRoom.maPhong}`)}
                    className="btn-primary py-3"
                  >
                    <CalendarPlus size={16} /> Đặt / Nhận phòng ngay
                  </button>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleMarkCleaning(selectedRoom.maPhong)}
                    className="btn-secondary py-3"
                  >
                    <Brush size={16} /> Chuyển sang Đang dọn
                  </button>
                </>
              )}

              {selectedRoom.trangThai === "DANG_DON" && (
                <button
                  disabled={actionLoading}
                  onClick={() => handleQuickCleanDone(selectedRoom.maPhong)}
                  className="btn-primary py-3 sm:col-span-2 bg-emerald-600 hover:bg-emerald-700"
                >
                  {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  Xác nhận Đã dọn xong (Chuyển về Trống)
                </button>
              )}

              {selectedRoom.trangThai === "DA_DAT" && selectedBooking && (
                <>
                  {selectedBooking.trangThai === "CHO_XAC_NHAN" ? (
                    <button
                      disabled={actionLoading}
                      onClick={() => handleQuickConfirm(selectedBooking.maDatPhong)}
                      className="btn-primary py-3"
                    >
                      <CheckCircle2 size={16} /> Xác nhận duyệt đơn
                    </button>
                  ) : (
                    <button
                      disabled={actionLoading}
                      onClick={() => handleQuickCheckIn(selectedBooking.maDatPhong)}
                      className="btn-primary py-3 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <KeyRound size={16} /> Làm thủ tục Check-in ngay
                    </button>
                  )}
                  <button
                    onClick={() => navigate("/le-tan/nghiep-vu")}
                    className="btn-secondary py-3"
                  >
                    <BedDouble size={16} /> Mở trang Nghiệp vụ
                  </button>
                </>
              )}

              {selectedRoom.trangThai === "DANG_O" && (
                <button
                  onClick={() =>
                    navigate(
                      selectedBooking
                        ? `/le-tan/nghiep-vu?maDatPhong=${selectedBooking.maDatPhong}`
                        : "/le-tan/nghiep-vu"
                    )
                  }
                  className="btn-primary py-3 sm:col-span-2"
                >
                  <KeyRound size={16} /> Thêm dịch vụ / Đổi phòng / Check-out
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
