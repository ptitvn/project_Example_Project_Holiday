import { useEffect, useMemo, useState, type ReactNode } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { ApiClientError } from "../../api/client";
import { listPhongSoDo, danhDauPhongDonXong } from "../../api/leTanApi";
import type { Phong, TrangThaiPhong } from "../../types/auth";
import { IconBed, IconKey, IconMop, IconSearch, IconBell } from "../../components/Icons";
import { Loader2, LayoutGrid, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";

const STATUS_CONFIG: Record<TrangThaiPhong, { label: string; dot: string }> = {
  TRONG: { label: "Trống", dot: "bg-success" },
  DA_DAT: { label: "Đã đặt", dot: "bg-primary" },
  DANG_O: { label: "Có khách", dot: "bg-danger" },
  DANG_DON: { label: "Đang dọn", dot: "bg-warning" },
};

export default function SoDoPhongPage() {
  const [items, setItems] = useState<Phong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locSoPhong, setLocSoPhong] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listPhongSoDo());
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được sơ đồ phòng.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!locSoPhong.trim()) return items;
    const kw = locSoPhong.trim().toLowerCase();
    return items.filter((p) => p.soPhong.toLowerCase().includes(kw));
  }, [items, locSoPhong]);

  const groupedFloors = useMemo(() => {
    const groups: Record<number, Phong[]> = {};
    filtered.forEach((p) => {
      const tang = p.tang ?? 0;
      if (!groups[tang]) groups[tang] = [];
      groups[tang].push(p);
    });
    return Object.keys(groups)
      .map(Number)
      .sort((a, b) => b - a);
  }, [filtered]);

  const stats = useMemo(() => {
    const s = { TRONG: 0, DA_DAT: 0, DANG_O: 0, DANG_DON: 0 };
    items.forEach((p) => s[p.trangThai]++);
    return s;
  }, [items]);

  return (
    <DashboardLayout title="Sơ đồ Phòng — Room Matrix">
      <div className="space-y-10 pb-24">
        <div className="mb-2 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="flex items-center gap-2 text-gold mb-2">
            <LayoutGrid size={16} />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Front Desk · Live View</span>
          </div>
          <h3 className="text-4xl font-serif text-navy mb-2">Giám sát trạng thái Buồng phòng</h3>
          <p className="text-gray-500 font-light max-w-2xl leading-relaxed">
            Toàn cảnh phòng theo từng tầng, tự động đổi màu theo trạng thái thực tế — giúp điều
            phối dọn phòng và chuẩn bị đón khách nhanh chóng.
          </p>
        </div>

        {/* Legend + stats */}
        <div className="flex flex-wrap items-center gap-4 bg-white p-6 rounded-sm border border-gray-100 shadow-sm">
          {(Object.keys(STATUS_CONFIG) as TrangThaiPhong[]).map((key) => (
            <div key={key} className="flex items-center gap-2 px-4 py-2 bg-gray-50/50 rounded-sm border border-gray-100">
              <span className={`w-2.5 h-2.5 rounded-full ${STATUS_CONFIG[key].dot}`} />
              <span className="text-xs font-bold text-navy">{STATUS_CONFIG[key].label}</span>
              <span className="text-xs text-gray-400">({stats[key]})</span>
            </div>
          ))}

          <div className="flex-1" />

          <div className="relative min-w-[220px]">
            <input
              placeholder="Tìm số phòng..."
              value={locSoPhong}
              onChange={(e) => setLocSoPhong(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-100 rounded-sm text-sm focus:outline-none focus:border-gold transition-all placeholder:text-gray-300"
            />
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
          </div>

          <button
            className="p-2.5 bg-navy text-white rounded-sm hover:bg-gold hover:text-navy transition-all"
            onClick={load}
            title="Làm mới"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <p className="text-xs text-gray-400 italic -mt-4">
          💡 Di chuột vào ô phòng đang <span className="font-bold text-warning">Đang dọn</span> (vàng) để đánh dấu đã dọn xong.
        </p>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3 animate-in fade-in">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6 text-gray-300">
            <Loader2 className="animate-spin" size={48} strokeWidth={1} />
            <p className="font-serif italic text-lg tracking-widest uppercase">Đang tải sơ đồ...</p>
          </div>
        ) : (
          <div className="space-y-14">
            {groupedFloors.map((tang) => (
              <div key={tang} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-gold rounded-full" />
                    <h4 className="text-xl font-serif text-navy">Tầng {tang === 0 ? "G (Sảnh)" : tang}</h4>
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
                  <span className="text-[9px] font-bold text-gray-300 uppercase tracking-[0.3em]">
                    {filtered.filter((p) => (p.tang ?? 0) === tang).length} Phòng
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                  {filtered
                    .filter((p) => (p.tang ?? 0) === tang)
                    .map((p) => (
                      <RoomCell key={p.maPhong} phong={p} onDonXong={load} />
                    ))}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="py-32 text-center text-gray-300 font-serif italic text-lg">
                Không tìm thấy phòng nào phù hợp.
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function RoomCell({ phong, onDonXong }: { phong: Phong; onDonXong: () => void }) {
  const trangThai = phong.trangThai;
  const [saving, setSaving] = useState(false);

  // Xanh = Trong, Xanh duong = Da dat, Do = Dang o (co khach), Vang = Dang don
  const styleByStatus: Record<TrangThaiPhong, string> = {
    TRONG: "bg-success/10 border-success/40 text-success hover:border-success",
    DA_DAT: "bg-primary/15 border-primary/50 text-primary hover:border-primary",
    DANG_O: "bg-danger border-danger text-white",
    DANG_DON: "bg-warning/15 border-warning/50 text-warning hover:border-warning",
  };

  const iconByStatus: Record<TrangThaiPhong, ReactNode> = {
    TRONG: <IconBed size={16} />,
    DA_DAT: <IconBell size={16} />,
    DANG_O: <IconKey size={16} />,
    DANG_DON: <IconMop size={16} />,
  };

  async function handleDonXong() {
    setSaving(true);
    try {
      await danhDauPhongDonXong(phong.maPhong);
      onDonXong();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không đổi được trạng thái phòng.");
      setSaving(false);
    }
  }

  return (
    <div
      className={`relative group/cell h-24 rounded-sm border flex flex-col items-center justify-center gap-1.5 transition-all duration-500 shadow-sm hover:shadow-xl hover:-translate-y-1 ${styleByStatus[trangThai]}`}
      title={`${phong.soPhong} — ${STATUS_CONFIG[trangThai].label} — ${phong.loaiPhong.tenLoaiPhong}`}
    >
      <span className={trangThai === "DANG_O" ? "text-gold" : ""}>{iconByStatus[trangThai]}</span>
      <span className="text-sm font-bold font-serif leading-none">{phong.soPhong}</span>
      <span
        className={`text-[8px] font-bold uppercase tracking-widest truncate max-w-full px-1 ${
          trangThai === "DANG_O" ? "text-white/60" : "opacity-70"
        }`}
      >
        {phong.loaiPhong.tenLoaiPhong}
      </span>

      {trangThai === "DANG_DON" && (
        <button
          onClick={handleDonXong}
          disabled={saving}
          title="Đánh dấu đã dọn xong — chuyển về Trống"
          className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-warning/95 text-white rounded-sm opacity-0 pointer-events-none group-hover/cell:opacity-100 group-hover/cell:pointer-events-auto transition-all duration-300"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
          <span className="text-[8px] font-bold uppercase tracking-widest">
            {saving ? "Đang cập nhật..." : "Dọn xong"}
          </span>
        </button>
      )}
    </div>
  );
}
