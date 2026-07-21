import { useEffect, useState, type FormEvent, useMemo } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import {
  createLoaiPhong,
  createPhong,
  deleteLoaiPhong,
  deletePhong,
  doiTrangThaiPhong,
  listLoaiPhong,
  listPhong,
  updateLoaiPhong,
  updatePhong,
} from "../../api/phongApi";
import { ApiClientError } from "../../api/client";
import type { LoaiPhong, LoaiPhongRequest, Phong, PhongRequest, TrangThaiPhong } from "../../types/auth";
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconFilter,
  IconSearch,
  IconMop,
  IconBed,
  IconKey,
  IconBell
} from "../../components/Icons";
import { Loader2, LayoutGrid, List, AlertCircle, ChevronRight, Sparkles, Users, CheckCircle2 } from "lucide-react";

function formatTien(n: number): string {
  return n.toLocaleString("vi-VN") + " đ";
}

export default function PhongManagement() {
  const [tab, setTab] = useState<"phong" | "loai-phong">("phong");

  return (
    <DashboardLayout title="Quản lý Lưu trú">
      <div className="mb-10 animate-in fade-in slide-in-from-left-4 duration-700">
        <div className="flex items-center gap-2 text-gold mb-2">
          <Sparkles size={16} />
          <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Hospitality Suite</span>
        </div>
        <h3 className="text-4xl font-serif text-navy mb-2">Hệ thống Phòng nghỉ</h3>
        <p className="text-gray-500 font-light max-w-2xl leading-relaxed">
          Giám sát trạng thái vận hành, điều phối dịch vụ và quản lý danh mục hạng phòng cao cấp tại Heritage Boutique & Spa.
        </p>
      </div>

      <div className="flex items-center gap-1 mb-10 border-b border-gray-100 p-1 bg-white/50 w-fit rounded-lg shadow-sm border">
        <button
          className={`px-8 py-2.5 rounded-md text-[10px] uppercase tracking-widest font-bold transition-all duration-500 ${tab === "phong" ? "bg-navy text-white shadow-lg" : "text-gray-400 hover:text-navy"}`}
          onClick={() => setTab("phong")}
        >
          Sơ đồ phòng
        </button>
        <button
          className={`px-8 py-2.5 rounded-md text-[10px] uppercase tracking-widest font-bold transition-all duration-500 ${tab === "loai-phong" ? "bg-navy text-white shadow-lg" : "text-gray-400 hover:text-navy"}`}
          onClick={() => setTab("loai-phong")}
        >
          Hạng phòng & Bảng giá
        </button>
      </div>

      <div className="animate-in fade-in duration-700">
        {tab === "phong" ? <PhongTab /> : <LoaiPhongTab />}
      </div>
    </DashboardLayout>
  );
}

/* ================================================================== */
/* TAB: DANH SACH PHONG (SƠ ĐỒ PHÒNG)                                  */
/* ================================================================== */

type PhongModalMode = { type: "create" } | { type: "edit"; phong: Phong } | null;

function PhongTab() {
  const [items, setItems] = useState<Phong[]>([]);
  const [loaiPhongs, setLoaiPhongs] = useState<LoaiPhong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<PhongModalMode>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const [filterSoPhong, setFilterSoPhong] = useState("");
  const [filterTrangThai, setFilterTrangThai] = useState<TrangThaiPhong | "">("");

  async function load(filters?: { soPhong?: string; trangThai?: TrangThaiPhong }) {
    setLoading(true);
    setError(null);
    try {
      const [phongs, lps] = await Promise.all([listPhong(filters), listLoaiPhong()]);
      setItems(phongs);
      setLoaiPhongs(lps);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách phòng.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const groupedRooms = useMemo(() => {
    const groups: Record<number, Phong[]> = {};
    items.forEach(p => {
      const tang = p.tang ?? 0;
      if (!groups[tang]) groups[tang] = [];
      groups[tang].push(p);
    });
    return Object.keys(groups).sort((a, b) => Number(b) - Number(a)).map(Number);
  }, [items]);

  const stats = useMemo(() => {
    const s = { TRONG: 0, DA_DAT: 0, DANG_O: 0, DANG_DON: 0 };
    items.forEach(p => s[p.trangThai]++);
    return s;
  }, [items]);

  function handleFilter(e: FormEvent) {
    e.preventDefault();
    load({
      soPhong: filterSoPhong || undefined,
      trangThai: filterTrangThai || undefined,
    });
  }

  function handleResetFilter() {
    setFilterSoPhong("");
    setFilterTrangThai("");
    load();
  }

  async function handleDelete(p: Phong) {
    if (!confirm(`Xoá phòng ${p.soPhong}?`)) return;
    try {
      await deletePhong(p.maPhong);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể xoá phòng này.");
    }
  }

  async function handleDonXong(p: Phong) {
    try {
      await doiTrangThaiPhong(p.maPhong, "TRONG");
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không đổi được trạng thái phòng.");
    }
  }

  return (
    <div className="space-y-10">
      {/* Stats Bar (Pattern #proportional-stats) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Phòng Sẵn sàng" count={stats.TRONG} total={items.length} color="text-success" bg="bg-success/10" icon={<IconBed />} />
        <StatCard label="Phòng Đã đặt" count={stats.DA_DAT} total={items.length} color="text-primary" bg="bg-primary/10" icon={<IconBell />} />
        <StatCard label="Khách đang lưu trú" count={stats.DANG_O} total={items.length} color="text-navy" bg="bg-navy/10" icon={<IconKey />} />
        <StatCard label="Đang làm phòng" count={stats.DANG_DON} total={items.length} color="text-gold" bg="bg-gold/10" icon={<IconMop />} />
      </div>

      {error && (
        <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3 animate-in fade-in">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 rounded-sm border border-gray-100 shadow-sm">
        <form className="flex flex-wrap items-center gap-4 flex-1" onSubmit={handleFilter}>
          <div className="relative min-w-[280px]">
            <input
              placeholder="Tìm số phòng..."
              value={filterSoPhong}
              onChange={(e) => setFilterSoPhong(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-gray-100 rounded-sm text-sm focus:outline-none focus:border-gold transition-all placeholder:text-gray-300"
            />
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
          </div>
          
          <select 
            value={filterTrangThai} 
            onChange={(e) => setFilterTrangThai(e.target.value as TrangThaiPhong | "")}
            className="px-4 py-3 bg-gray-50/50 border border-gray-100 rounded-sm text-sm focus:outline-none focus:border-gold text-navy font-medium"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="TRONG">Còn trống</option>
            <option value="DA_DAT">Đã đặt trước</option>
            <option value="DANG_O">Đang có khách</option>
            <option value="DANG_DON">Đang dọn dẹp</option>
          </select>

          <button className="px-6 py-3 bg-navy text-white text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all flex items-center gap-2 active:scale-95" type="submit">
            <IconFilter size={14} />
            Lọc dữ liệu
          </button>
          
          {(filterSoPhong || filterTrangThai) && (
            <button className="text-xs font-bold text-gray-400 hover:text-danger tracking-widest uppercase transition-colors" type="button" onClick={handleResetFilter}>
              Xoá lọc
            </button>
          )}
        </form>

        <div className="flex items-center gap-4 border-l lg:pl-6 border-gray-100">
          <div className="flex bg-gray-50 p-1 rounded-sm border border-gray-100">
            <button 
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-sm transition-all ${viewMode === "grid" ? "bg-white shadow-sm text-gold" : "text-gray-400 hover:text-navy"}`}
              title="Xem dạng lưới"
            >
              <LayoutGrid size={18} />
            </button>
            <button 
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-sm transition-all ${viewMode === "table" ? "bg-white shadow-sm text-gold" : "text-gray-400 hover:text-navy"}`}
              title="Xem dạng danh sách"
            >
              <List size={18} />
            </button>
          </div>

          <button
            className="px-6 py-3 bg-gold text-navy font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold-hover transition-all flex items-center gap-2 shadow-xl shadow-gold/10 active:scale-95"
            onClick={() => setModal({ type: "create" })}
            disabled={loaiPhongs.length === 0}
          >
            <IconPlus size={16} />
            Khởi tạo phòng
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-6 text-gray-300">
          <Loader2 className="animate-spin" size={48} strokeWidth={1} />
          <p className="font-serif italic text-lg tracking-widest uppercase">Đang đồng bộ sơ đồ...</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="space-y-16 pb-20">
          {groupedRooms.map(floorNum => (
            <div key={floorNum} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-6 bg-gold rounded-full" />
                   <h4 className="text-xl font-serif text-navy">Tầng {floorNum === 0 ? "G (Sảnh)" : floorNum}</h4>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
                <span className="text-[9px] font-bold text-gray-300 uppercase tracking-[0.3em]">
                  {items.filter(p => (p.tang ?? 0) === floorNum).length} Phòng
                </span>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
                {items.filter(p => (p.tang ?? 0) === floorNum).map(p => (
                  <RoomTile 
                    key={p.maPhong} 
                    phong={p} 
                    onEdit={() => setModal({ type: "edit", phong: p })} 
                    onDelete={() => handleDelete(p)} 
                    onDonXong={() => handleDonXong(p)}
                  />
                ))}
              </div>
            </div>
          ))}
          {items.length === 0 && <EmptyState />}
        </div>
      ) : (
        <div className="bg-white rounded-sm border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 text-gray-400 uppercase text-[9px] font-bold tracking-[0.2em] border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">Số phòng</th>
                <th className="px-8 py-5">Vị trí</th>
                <th className="px-8 py-5">Hạng phòng</th>
                <th className="px-8 py-5">Giá lưu trú</th>
                <th className="px-8 py-5">Trạng thái</th>
                <th className="px-8 py-5 text-right">Quản lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map(p => (
                <tr key={p.maPhong} className="hover:bg-cream/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${p.trangThai === 'TRONG' ? 'bg-success' : p.trangThai === 'DANG_O' ? 'bg-navy' : 'bg-gold'}`} />
                      <span className="font-bold text-navy font-serif text-lg">Phòng {p.soPhong}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-xs text-gray-500 font-medium">Tầng {p.tang ?? "—"}</td>
                  <td className="px-8 py-5 text-xs font-bold text-gold uppercase tracking-widest">{p.loaiPhong.tenLoaiPhong}</td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-navy text-sm">{formatTien(p.loaiPhong.giaTheoNgay)}</span>
                      <span className="text-[9px] text-gray-400 uppercase tracking-tighter">/ Ngày</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <StatusPill status={p.trangThai} />
                  </td>
                  <td className="px-8 py-5 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center justify-end gap-2">
                      {p.trangThai === "DANG_DON" && (
                        <button
                          onClick={() => handleDonXong(p)}
                          title="Đánh dấu đã dọn xong — chuyển về Trống"
                          className="p-2 bg-warning/10 text-warning hover:bg-warning hover:text-white rounded-sm transition-all"
                        >
                          <CheckCircle2 size={14} />
                        </button>
                      )}
                      <button onClick={() => setModal({ type: "edit", phong: p })} className="p-2 bg-navy/5 text-navy hover:bg-navy hover:text-white rounded-sm transition-all">
                        <IconEdit size={14} />
                      </button>
                      <button onClick={() => handleDelete(p)} className="p-2 bg-danger/5 text-danger hover:bg-danger hover:text-white rounded-sm transition-all">
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-32 text-center text-gray-300 font-serif italic text-lg">Không tìm thấy kết quả phù hợp.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === "create" && (
        <PhongFormModal
          title="Thêm phòng mới"
          loaiPhongs={loaiPhongs}
          onClose={() => setModal(null)}
          onSaved={() => load()}
        />
      )}
      {modal?.type === "edit" && (
        <PhongFormModal
          title={`Chi tiết Phòng ${modal.phong.soPhong}`}
          loaiPhongs={loaiPhongs}
          initial={modal.phong}
          onClose={() => setModal(null)}
          onSaved={() => load()}
        />
      )}
    </div>
  );
}

/* --- REUSABLE SUB-COMPONENTS --- */

function StatCard({ label, count, total, color, bg, icon }: { label: string, count: number, total: number, color: string, bg: string, icon: React.ReactNode }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className={`p-8 rounded-sm border border-gray-100 bg-white shadow-sm flex items-center justify-between relative overflow-hidden group hover:shadow-lg transition-all duration-500`}>
      <div className={`absolute bottom-0 left-0 h-0.5 transition-all duration-[2000ms] ease-out ${color.replace('text-', 'bg-')}`} style={{ width: `${percentage}%` }} />
      <div className="space-y-2 relative z-10">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">{label}</p>
        <div className="flex items-baseline gap-2">
          <h5 className={`text-5xl font-serif font-bold ${color}`}>{count}</h5>
          <span className="text-gray-300 text-sm font-medium italic">căn</span>
        </div>
      </div>
      <div className={`w-16 h-16 rounded-full ${bg} ${color} flex items-center justify-center transition-all duration-700 group-hover:scale-110 group-hover:rotate-12`}>
        {icon}
      </div>
    </div>
  );
}

function RoomTile({ phong, onEdit, onDelete, onDonXong }: { phong: Phong, onEdit: () => void, onDelete: () => void, onDonXong: () => void }) {
  const isOccupied = phong.trangThai === "DANG_O";
  const isCleaning = phong.trangThai === "DANG_DON";
  const isReserved = phong.trangThai === "DA_DAT";
  
  return (
    <div 
      className={`relative h-36 rounded-sm border p-5 flex flex-col justify-between transition-all duration-500 cursor-pointer shadow-sm hover:shadow-2xl hover:-translate-y-2 overflow-hidden group ${
        isOccupied ? "bg-navy border-navy text-white" : 
        isReserved ? "bg-primary/10 border-primary/40 text-primary" :
        isCleaning ? "bg-gold/5 border-gold/30 text-navy diagonal-stripes" : 
        "bg-white border-gray-100 text-navy hover:border-gold/50"
      }`}
      onClick={onEdit}
    >
      {/* Decorative Gradient Overlay */}
      {!isOccupied && !isCleaning && !isReserved && (
        <div className="absolute top-0 right-0 w-12 h-12 bg-gold/5 rounded-full -mr-6 -mt-6 group-hover:scale-150 transition-transform duration-700" />
      )}

      {isCleaning && (
        <button
          onClick={(e) => { e.stopPropagation(); onDonXong(); }}
          title="Đánh dấu đã dọn xong — chuyển về Trống"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-warning/95 text-white opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300"
        >
          <CheckCircle2 size={20} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Dọn xong</span>
        </button>
      )}

      <div className="flex items-start justify-between relative z-10">
        <div className="flex flex-col">
          <span className="text-2xl font-bold font-serif leading-none mb-1">{phong.soPhong}</span>
          <span className={`text-[8px] font-bold uppercase tracking-widest ${isOccupied ? "text-white/40" : "text-gray-300"}`}>
            Heritage Suite
          </span>
        </div>
        <div className={`p-2 rounded-full transition-all duration-500 ${isOccupied ? "bg-gold text-navy" : isReserved ? "bg-primary/20 text-primary" : "bg-navy/5 text-navy/40 group-hover:bg-gold/20 group-hover:text-gold"}`}>
          {isOccupied ? <IconKey size={14} /> : isReserved ? <IconBell size={14} /> : isCleaning ? <IconMop size={14} /> : <IconBed size={14} />}
        </div>
      </div>

      <div className="space-y-2 relative z-10">
        <div className="flex items-center justify-between">
          <p className={`text-[10px] font-bold uppercase tracking-widest truncate max-w-[80%] ${isOccupied ? "text-gold" : "text-navy/70"}`}>
            {phong.loaiPhong.tenLoaiPhong}
          </p>
          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(); }} 
              className="p-1.5 text-danger hover:scale-125 transition-transform"
            >
              <IconTrash size={14} />
            </button>
          </div>
        </div>
        <div className={`h-0.5 w-full bg-current opacity-10 rounded-full overflow-hidden`}>
           <div className={`h-full bg-gold transition-all duration-1000 w-0 group-hover:w-full`} />
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: TrangThaiPhong }) {
  const configs = {
    TRONG: { label: "Sẵn sàng", class: "bg-success/10 text-success border-success/30" },
    DA_DAT: { label: "Đã đặt", class: "bg-primary/10 text-primary border-primary/30" },
    DANG_O: { label: "Đang ở", class: "bg-navy/10 text-navy border-navy/30" },
    DANG_DON: { label: "Dọn dẹp", class: "bg-gold/10 text-gold border-gold/30" },
  };
  const config = configs[status];
  return (
    <span className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${config.class}`}>
      {config.label}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="py-40 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-700">
      <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-200 mb-8 border border-gray-100 relative">
        <LayoutGrid size={48} strokeWidth={1} />
        <div className="absolute inset-0 border border-gold/10 rounded-full scale-125 animate-ping opacity-20" />
      </div>
      <h5 className="text-2xl font-serif text-navy mb-3">Thông tin trống</h5>
      <p className="text-gray-400 font-light max-w-xs text-sm">Hệ thống không tìm thấy phòng nào phù hợp với các tiêu chí lọc hiện tại.</p>
    </div>
  );
}

/* ================================================================== */
/* TAB: LOAI PHONG & BANG GIA                                          */
/* ================================================================== */

type LoaiPhongModalMode = { type: "create" } | { type: "edit"; lp: LoaiPhong } | null;

function LoaiPhongTab() {
  const [items, setItems] = useState<LoaiPhong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<LoaiPhongModalMode>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listLoaiPhong());
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách loại phòng.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(lp: LoaiPhong) {
    if (!confirm(`Xoá loại phòng "${lp.tenLoaiPhong}"? Tất cả các phòng thuộc loại này cũng sẽ bị ảnh hưởng.`)) return;
    try {
      await deleteLoaiPhong(lp.maLoaiPhong);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể xoá loại phòng này.");
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-6 border-l-2 border-gold pl-8">
        <div>
          <h4 className="text-3xl font-serif text-navy mb-2">Danh mục Hạng phòng</h4>
          <p className="text-sm text-gray-400 max-w-lg font-light italic">Định nghĩa các tiêu chuẩn phục vụ, bảng giá lưu trú và tiện nghi đặc quyền cho từng phân khúc khách hàng.</p>
        </div>
        <button 
          className="px-8 py-3.5 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all flex items-center gap-3 shadow-2xl shadow-navy/20 active:scale-95 group" 
          onClick={() => setModal({ type: "create" })}
        >
          <IconPlus size={18} />
          Thêm hạng phòng mới
          <ChevronRight size={14} className="transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {error && (
        <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3 animate-in fade-in">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
        {loading ? (
          <div className="col-span-full py-32 text-center text-gray-300 font-serif italic text-xl tracking-widest uppercase animate-pulse">Đang truy xuất bảng giá...</div>
        ) : items.length === 0 ? (
          <div className="col-span-full py-40 text-center text-gray-400 font-light italic text-lg">Hệ thống chưa thiết lập hạng phòng nào.</div>
        ) : items.map((lp) => (
          <div key={lp.maLoaiPhong} className="bg-white rounded-sm border border-gray-100 shadow-sm overflow-hidden group hover:shadow-2xl transition-all duration-700 border-b-4 border-b-gold/30 flex flex-col h-full animate-in fade-in zoom-in-95 duration-500">
            <div className="p-10 space-y-8 flex-1">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h5 className="text-3xl font-serif text-navy mb-2 truncate group-hover:text-gold transition-colors duration-500">{lp.tenLoaiPhong}</h5>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-gold" />
                    <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">{lp.sucChua ?? 0} Vị khách tối đa</span>
                  </div>
                </div>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
                  <button onClick={() => setModal({ type: "edit", lp })} className="p-2.5 text-navy bg-gray-50 hover:bg-gold hover:text-navy rounded-sm transition-all shadow-sm"><IconEdit size={14} /></button>
                  <button onClick={() => handleDelete(lp)} className="p-2.5 text-danger bg-danger/5 hover:bg-danger hover:text-white rounded-sm transition-all shadow-sm"><IconTrash size={14} /></button>
                </div>
              </div>

              <div className="py-8 border-y border-gray-50 grid grid-cols-2 gap-6 relative">
                 <div className="absolute inset-y-0 left-1/2 w-px bg-gray-50" />
                <div className="space-y-1.5 text-center">
                  <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest block">Theo Ngày</span>
                  <p className="text-2xl font-bold text-navy font-serif tracking-tight">{formatTien(lp.giaTheoNgay)}</p>
                </div>
                <div className="space-y-1.5 text-center">
                  <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest block">Theo Giờ</span>
                  <p className="text-2xl font-bold text-navy font-serif tracking-tight">{formatTien(lp.giaTheoGio)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                   <div className="h-px w-4 bg-gold" />
                   <span className="text-[9px] font-bold text-gold uppercase tracking-[0.3em]">Đặc quyền & Tiện nghi</span>
                </div>
                <p className="text-sm text-gray-500 font-light leading-relaxed italic line-clamp-4">
                  {lp.moTa || "Thông tin tiện nghi đang được cập nhật bởi quản lý buồng phòng."}
                </p>
              </div>
            </div>
            
            <div className="px-10 py-6 bg-gray-50/50 flex items-center justify-between group/footer cursor-pointer hover:bg-navy transition-colors duration-500">
               <span className="text-[9px] font-bold text-navy group-hover/footer:text-white uppercase tracking-widest transition-colors">Xem chi tiết căn</span>
               <ArrowRight size={14} className="text-gold group-hover/footer:translate-x-2 transition-transform" />
            </div>
          </div>
        ))}
      </div>

      {modal?.type === "create" && (
        <LoaiPhongFormModal title="Thêm hạng phòng mới" onClose={() => setModal(null)} onSaved={load} />
      )}
      {modal?.type === "edit" && (
        <LoaiPhongFormModal
          title={`Chi tiết Hạng phòng: ${modal.lp.tenLoaiPhong}`}
          initial={modal.lp}
          onClose={() => setModal(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}

/* --- MODALS --- */

function PhongFormModal({ title, loaiPhongs, initial, onClose, onSaved }: { title: string; loaiPhongs: LoaiPhong[]; initial?: Phong; onClose: () => void; onSaved: () => void; }) {
  const [form, setForm] = useState<PhongRequest>({
    soPhong: initial?.soPhong ?? "",
    tang: initial?.tang ?? null,
    maLoaiPhong: initial?.loaiPhong.maLoaiPhong ?? loaiPhongs[0]?.maLoaiPhong ?? 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (initial) await updatePhong(initial.maPhong, form);
      else await createPhong(form);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-8 pt-6">
        {error && <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-xs italic flex items-center gap-3"><AlertCircle size={14} /> {error}</div>}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Số phòng</label>
            <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="Vd: 101" value={form.soPhong} onChange={(e) => setForm({ ...form, soPhong: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Tầng</label>
            <input type="number" className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="Vd: 1" value={form.tang ?? ""} onChange={(e) => setForm({ ...form, tang: e.target.value ? Number(e.target.value) : null })} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 text-gold">Hạng phòng áp dụng</label>
          <select className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-medium" value={form.maLoaiPhong} onChange={(e) => setForm({ ...form, maLoaiPhong: Number(e.target.value) })}>
            {loaiPhongs.map((lp) => (
              <option key={lp.maLoaiPhong} value={lp.maLoaiPhong}>{lp.tenLoaiPhong} — {formatTien(lp.giaTheoNgay)}/ngày</option>
            ))}
          </select>
        </div>
        <button className="w-full bg-navy text-white font-bold py-4 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3" type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" size={14} />}
          {saving ? "Đang xác thực dữ liệu..." : "Lưu thay đổi thiết lập"}
        </button>
      </form>
    </Modal>
  );
}

function LoaiPhongFormModal({ title, initial, onClose, onSaved }: { title: string; initial?: LoaiPhong; onClose: () => void; onSaved: () => void; }) {
  const [form, setForm] = useState<LoaiPhongRequest>({
    tenLoaiPhong: initial?.tenLoaiPhong ?? "",
    giaTheoGio: initial?.giaTheoGio ?? 0,
    giaTheoNgay: initial?.giaTheoNgay ?? 0,
    sucChua: initial?.sucChua ?? null,
    moTa: initial?.moTa ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (initial) await updateLoaiPhong(initial.maLoaiPhong, form);
      else await createLoaiPhong(form);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-8 pt-6">
        {error && <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-xs italic flex items-center gap-3"><AlertCircle size={14} /> {error}</div>}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Tên hạng phòng</label>
          <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-serif text-lg" placeholder="Vd: Heritage Royal Suite" value={form.tenLoaiPhong} onChange={(e) => setForm({ ...form, tenLoaiPhong: e.target.value })} required />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Giá theo ngày (đ)</label>
            <input type="number" className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-bold" value={form.giaTheoNgay} onChange={(e) => setForm({ ...form, giaTheoNgay: Number(e.target.value) })} required />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Giá theo giờ (đ)</label>
            <input type="number" className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-bold" value={form.giaTheoGio} onChange={(e) => setForm({ ...form, giaTheoGio: Number(e.target.value) })} required />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Sức chứa (Người)</label>
          <input type="number" className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="Vd: 4" value={form.sucChua ?? ""} onChange={(e) => setForm({ ...form, sucChua: e.target.value ? Number(e.target.value) : null })} />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Đặc quyền & Tiện nghi</label>
          <textarea className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold min-h-[120px] leading-relaxed italic" placeholder="Mô tả các tiện ích đặc biệt..." value={form.moTa} onChange={(e) => setForm({ ...form, moTa: e.target.value })} />
        </div>
        <button className="w-full bg-navy text-white font-bold py-4 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3" type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" size={14} />}
          Lưu thiết lập hạng phòng
        </button>
      </form>
    </Modal>
  );
}

function ArrowRight(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}
