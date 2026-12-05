import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { formatVND } from "../../components/FolioModal";
import { useToast } from "../../components/Toast";
import { getLichSuKhachHang, listKhachHangCrm } from "../../api/leTanApi";
import type { DatPhongResponse, KhachHangCrm } from "../../types/auth";
import { Award, CreditCard, History, Loader2, Mail, Phone, Search, Users } from "lucide-react";

const TIER_META: Record<KhachHangCrm["hangThanhVien"], { label: string; cls: string }> = {
  KIM_CUONG: { label: "Hạng Kim Cương", cls: "bg-purple-100 text-purple-800 border-purple-200" },
  VANG: { label: "Hạng Vàng", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  THAN_THIET: { label: "Thân thiết", cls: "bg-blue-100 text-blue-800 border-blue-200" },
  MOI: { label: "Khách mới", cls: "bg-slate-100 text-slate-600 border-slate-200" },
};

export default function KhachHangCrmPage() {
  const { showToast } = useToast();
  const [guests, setGuests] = useState<KhachHangCrm[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("ALL");

  const [selectedGuest, setSelectedGuest] = useState<KhachHangCrm | null>(null);
  const [history, setHistory] = useState<DatPhongResponse[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    listKhachHangCrm()
      .then(setGuests)
      .catch(() => showToast("Không tải được danh bạ khách hàng.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return guests.filter((g) => {
      if (tierFilter !== "ALL" && g.hangThanhVien !== tierFilter) return false;
      if (!kw) return true;
      return (
        g.hoTen.toLowerCase().includes(kw) ||
        g.soDienThoai.includes(kw) ||
        (g.email && g.email.toLowerCase().includes(kw)) ||
        (g.cmndCccd && g.cmndCccd.includes(kw))
      );
    });
  }, [guests, search, tierFilter]);

  async function openHistory(g: KhachHangCrm) {
    setSelectedGuest(g);
    setLoadingHistory(true);
    try {
      const data = await getLichSuKhachHang(
        g.maKH ? { maKH: g.maKH } : { soDienThoai: g.soDienThoai }
      );
      setHistory(data);
    } catch {
      showToast("Không tải được lịch sử lưu trú.", "error");
    } finally {
      setLoadingHistory(false);
    }
  }

  return (
    <DashboardLayout
      title="Danh bạ Khách hàng (CRM)"
      subtitle="Tổng hợp hồ sơ khách thành viên & khách vãng lai, tự động phân hạng theo chi tiêu tích luỹ"
    >
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-4">
            <span className="text-xs text-slate-500 font-semibold">Tổng số khách hàng</span>
            <p className="text-2xl font-bold text-navy mt-1">{guests.length}</p>
          </div>
          <div className="card-surface p-4">
            <span className="text-xs text-slate-500 font-semibold">Thành viên đăng ký</span>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {guests.filter((g) => g.loaiKhach === "THANH_VIEN").length}
            </p>
          </div>
          <div className="card-surface p-4">
            <span className="text-xs text-slate-500 font-semibold">Khách vãng lai tại quầy</span>
            <p className="text-2xl font-bold text-blue-700 mt-1">
              {guests.filter((g) => g.loaiKhach === "VANG_LAI").length}
            </p>
          </div>
          <div className="card-surface p-4">
            <span className="text-xs text-slate-500 font-semibold">Khách VIP (Vàng / Kim Cương)</span>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {guests.filter((g) => g.hangThanhVien === "VANG" || g.hangThanhVien === "KIM_CUONG").length}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: "Tất cả hạng" },
              { id: "KIM_CUONG", label: "Kim Cương" },
              { id: "VANG", label: "Hạng Vàng" },
              { id: "THAN_THIET", label: "Thân thiết" },
              { id: "MOI", label: "Khách mới" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTierFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tierFilter === t.id
                    ? "bg-navy text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên, SĐT, email, CCCD..."
              className="input-field pl-9 py-2"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-20 flex justify-center text-slate-400">
            <Loader2 className="animate-spin" size={28} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-surface py-16 text-center text-slate-400 text-sm">
            <Users size={36} className="mx-auto mb-2 opacity-40" />
            Chưa có khách hàng nào khớp với tiêu chí tìm kiếm.
          </div>
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Khách hàng</th>
                    <th className="px-5 py-3.5">Liên hệ & Giấy tờ</th>
                    <th className="px-5 py-3.5 text-center">Số lượt ở</th>
                    <th className="px-5 py-3.5 text-right">Tổng chi tiêu</th>
                    <th className="px-5 py-3.5">Phân hạng</th>
                    <th className="px-5 py-3.5 text-right">Lịch sử</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((g) => {
                    const tier = TIER_META[g.hangThanhVien];
                    return (
                      <tr key={g.idKey} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <span className="font-bold text-navy block">{g.hoTen}</span>
                          <span className="text-[11px] text-slate-400">
                            {g.loaiKhach === "THANH_VIEN" ? "Tài khoản thành viên" : "Khách vãng lai"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <Phone size={12} className="text-slate-400" /> {g.soDienThoai}
                          </div>
                          {g.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail size={12} className="text-slate-400" /> {g.email}
                            </div>
                          )}
                          {g.cmndCccd && (
                            <div className="flex items-center gap-1.5">
                              <CreditCard size={12} className="text-slate-400" /> CCCD: {g.cmndCccd}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-center font-semibold text-slate-700">{g.soLanLuuTru}</td>
                        <td className="px-5 py-4 text-right font-bold text-navy">{formatVND(g.tongChiTieu)}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tier.cls}`}>
                            <Award size={12} /> {tier.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button onClick={() => openHistory(g)} className="btn-secondary py-1.5 px-3 text-xs">
                            <History size={14} /> Xem lịch sử
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedGuest && (
        <Modal
          title={`Lịch sử đặt phòng — ${selectedGuest.hoTen}`}
          subtitle={`${selectedGuest.soDienThoai} • Tổng chi tiêu: ${formatVND(selectedGuest.tongChiTieu)}`}
          maxWidth="xl"
          onClose={() => setSelectedGuest(null)}
        >
          {loadingHistory ? (
            <div className="py-10 flex justify-center text-slate-400">
              <Loader2 className="animate-spin" size={24} />
            </div>
          ) : history.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">Khách hàng chưa có đơn đặt phòng nào.</p>
          ) : (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {history.map((d) => (
                <div
                  key={d.maDatPhong}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-navy">
                      Phòng {d.phong.soPhong} — {d.phong.loaiPhong.tenLoaiPhong}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(d.ngayGioNhanDuKien).toLocaleDateString("vi-VN")} →{" "}
                      {new Date(d.ngayGioTraDuKien).toLocaleDateString("vi-VN")} •{" "}
                      {d.hinhThucThue === "THEO_GIO" ? "Theo giờ" : "Theo ngày"}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-navy block">{formatVND(d.tamTinh)}</span>
                    <span className="text-[11px] text-slate-500">{d.trangThai}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </DashboardLayout>
  );
}
