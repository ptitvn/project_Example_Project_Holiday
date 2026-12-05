import { useEffect, useMemo, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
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
  AlertCircle,
  CheckCircle2,
  Edit2,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";

const STATUS_BADGE: Record<TrangThaiPhong, { label: string; cls: string }> = {
  TRONG: { label: "Trống", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  DA_DAT: { label: "Đã đặt", cls: "bg-blue-100 text-blue-800 border-blue-200" },
  DANG_O: { label: "Đang ở", cls: "bg-rose-100 text-rose-800 border-rose-200" },
  DANG_DON: { label: "Đang dọn", cls: "bg-amber-100 text-amber-800 border-amber-200" },
};

export default function PhongManagement() {
  const [tab, setTab] = useState<"phong" | "loai-phong">("phong");

  return (
    <DashboardLayout
      title="Quản lý Phòng & Bảng giá"
      subtitle="Thiết lập danh sách phòng theo tầng, hạng phòng và đơn giá thuê theo giờ/ngày"
    >
      <div className="space-y-6">
        <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl shadow-2xs">
          <button
            onClick={() => setTab("phong")}
            className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === "phong" ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
            }`}
          >
            Danh sách Phòng
          </button>
          <button
            onClick={() => setTab("loai-phong")}
            className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === "loai-phong" ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
            }`}
          >
            Hạng phòng & Bảng giá
          </button>
        </div>

        {tab === "phong" ? <PhongTab /> : <LoaiPhongTab />}
      </div>
    </DashboardLayout>
  );
}

type PhongModalMode = { type: "create" } | { type: "edit"; phong: Phong } | null;

function PhongTab() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Phong[]>([]);
  const [loaiPhongs, setLoaiPhongs] = useState<LoaiPhong[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<PhongModalMode>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<TrangThaiPhong | "ALL">("ALL");

  async function load() {
    setLoading(true);
    try {
      const [phongs, lps] = await Promise.all([listPhong(), listLoaiPhong()]);
      setItems(phongs);
      setLoaiPhongs(lps);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tải được danh sách phòng.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return items.filter((p) => {
      if (filterStatus !== "ALL" && p.trangThai !== filterStatus) return false;
      if (!kw) return true;
      return (
        p.soPhong.toLowerCase().includes(kw) ||
        p.loaiPhong.tenLoaiPhong.toLowerCase().includes(kw)
      );
    });
  }, [items, search, filterStatus]);

  async function handleDelete(p: Phong) {
    if (!confirm(`Xoá phòng ${p.soPhong}?`)) return;
    try {
      await deletePhong(p.maPhong);
      showToast(`Đã xoá phòng ${p.soPhong}.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xoá phòng.", "error");
    }
  }

  async function handleDonXong(p: Phong) {
    try {
      await doiTrangThaiPhong(p.maPhong, "TRONG");
      showToast(`Phòng ${p.soPhong} đã chuyển về trạng thái Trống.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể đổi trạng thái.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <div className="card-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Tìm số phòng, hạng phòng..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as TrangThaiPhong | "ALL")}
            className="input-field py-2 w-auto"
          >
            <option value="ALL">Tất cả trạng thái ({items.length})</option>
            <option value="TRONG">Còn trống</option>
            <option value="DA_DAT">Đã đặt trước</option>
            <option value="DANG_O">Đang có khách</option>
            <option value="DANG_DON">Đang dọn dẹp</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-md ${viewMode === "table" ? "bg-white shadow-xs text-navy" : "text-slate-500"}`}
              title="Dạng bảng"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md ${viewMode === "grid" ? "bg-white shadow-xs text-navy" : "text-slate-500"}`}
              title="Dạng ô lưới"
            >
              <LayoutGrid size={16} />
            </button>
          </div>

          <button
            onClick={() => setModal({ type: "create" })}
            disabled={loaiPhongs.length === 0}
            className="btn-primary py-2"
          >
            <Plus size={16} /> Thêm phòng mới
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center text-slate-400">
          <Loader2 className="animate-spin" size={28} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface py-16 text-center text-slate-400 text-sm">
          Không tìm thấy phòng phù hợp.
        </div>
      ) : viewMode === "table" ? (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Số phòng</th>
                  <th className="px-5 py-3.5">Tầng</th>
                  <th className="px-5 py-3.5">Hạng phòng</th>
                  <th className="px-5 py-3.5">Giá ngày / giờ</th>
                  <th className="px-5 py-3.5">Trạng thái</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.maPhong} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-bold text-navy">Phòng {p.soPhong}</td>
                    <td className="px-5 py-3.5 text-slate-600">Tầng {p.tang ?? "—"}</td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">{p.loaiPhong.tenLoaiPhong}</td>
                    <td className="px-5 py-3.5 text-xs">
                      <strong className="text-navy block">{formatVND(p.loaiPhong.giaTheoNgay)}/ngày</strong>
                      <span className="text-slate-500">{formatVND(p.loaiPhong.giaTheoGio)}/giờ</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_BADGE[p.trangThai].cls}`}>
                        {STATUS_BADGE[p.trangThai].label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.trangThai === "DANG_DON" && (
                          <button
                            onClick={() => handleDonXong(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 size={13} /> Dọn xong
                          </button>
                        )}
                        <button
                          onClick={() => setModal({ type: "edit", phong: p })}
                          className="btn-secondary py-1.5 px-2.5 text-xs"
                        >
                          <Edit2 size={13} /> Sửa
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((p) => (
            <div
              key={p.maPhong}
              onClick={() => setModal({ type: "edit", phong: p })}
              className="card-surface p-4 cursor-pointer hover:border-navy/40 transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-navy">P.{p.soPhong}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_BADGE[p.trangThai].cls}`}>
                  {STATUS_BADGE[p.trangThai].label}
                </span>
              </div>
              <p className="text-xs text-slate-600 truncate">{p.loaiPhong.tenLoaiPhong}</p>
              <p className="text-xs font-bold text-navy">{formatVND(p.loaiPhong.giaTheoNgay)}/ngày</p>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <PhongFormModal
          loaiPhongs={loaiPhongs}
          initial={modal.type === "edit" ? modal.phong : undefined}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
    </div>
  );
}

type LoaiPhongModalMode = { type: "create" } | { type: "edit"; lp: LoaiPhong } | null;

function LoaiPhongTab() {
  const { showToast } = useToast();
  const [items, setItems] = useState<LoaiPhong[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<LoaiPhongModalMode>(null);

  async function load() {
    setLoading(true);
    try {
      setItems(await listLoaiPhong());
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tải được hạng phòng.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete(lp: LoaiPhong) {
    if (!confirm(`Xoá hạng phòng "${lp.tenLoaiPhong}"?`)) return;
    try {
      await deleteLoaiPhong(lp.maLoaiPhong);
      showToast("Đã xoá hạng phòng.");
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xoá hạng phòng đang có phòng sử dụng.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <div className="card-surface p-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-navy">Danh mục Hạng phòng ({items.length})</h3>
          <p className="text-xs text-slate-500">Cấu hình giá thuê theo giờ, theo ngày và sức chứa tiêu chuẩn</p>
        </div>
        <button onClick={() => setModal({ type: "create" })} className="btn-primary py-2">
          <Plus size={16} /> Thêm hạng phòng
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center text-slate-400">
          <Loader2 className="animate-spin" size={28} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((lp) => (
            <div key={lp.maLoaiPhong} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold text-navy">{lp.tenLoaiPhong}</h4>
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1 mt-0.5">
                      <Users size={13} className="text-gold-hover" /> Tối đa {lp.sucChua ?? 2} khách
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Giá theo ngày</span>
                    <strong className="text-base text-navy">{formatVND(lp.giaTheoNgay)}</strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Giá theo giờ</span>
                    <strong className="text-base text-navy">{formatVND(lp.giaTheoGio)}</strong>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {lp.moTa || "Chưa có mô tả tiện nghi."}
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setModal({ type: "edit", lp })}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Edit2 size={13} /> Chỉnh sửa
                </button>
                <button
                  onClick={() => handleDelete(lp)}
                  className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <LoaiPhongFormModal
          initial={modal.type === "edit" ? modal.lp : undefined}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function PhongFormModal({
  loaiPhongs,
  initial,
  onClose,
  onSaved,
}: {
  loaiPhongs: LoaiPhong[];
  initial?: Phong;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<PhongRequest>({
    soPhong: initial?.soPhong ?? "",
    tang: initial?.tang ?? 1,
    maLoaiPhong: initial?.loaiPhong.maLoaiPhong ?? loaiPhongs[0]?.maLoaiPhong ?? 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (initial) {
        await updatePhong(initial.maPhong, form);
        showToast(`Đã cập nhật phòng ${form.soPhong}!`);
      } else {
        await createPhong(form);
        showToast(`Đã tạo phòng ${form.soPhong}!`);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={initial ? `Sửa Phòng ${initial.soPhong}` : "Thêm phòng mới"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Số phòng *</label>
            <input
              className="input-field"
              placeholder="Vd: 104"
              value={form.soPhong}
              onChange={(e) => setForm({ ...form, soPhong: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Tầng</label>
            <input
              type="number"
              className="input-field"
              value={form.tang ?? ""}
              onChange={(e) => setForm({ ...form, tang: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Hạng phòng *</label>
          <select
            className="input-field"
            value={form.maLoaiPhong}
            onChange={(e) => setForm({ ...form, maLoaiPhong: Number(e.target.value) })}
          >
            {loaiPhongs.map((lp) => (
              <option key={lp.maLoaiPhong} value={lp.maLoaiPhong}>
                {lp.tenLoaiPhong} — {formatVND(lp.giaTheoNgay)}/ngày
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Huỷ
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={15} className="animate-spin" />}
            Lưu phòng
          </button>
        </div>
      </form>
    </Modal>
  );
}

function LoaiPhongFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: LoaiPhong;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<LoaiPhongRequest>({
    tenLoaiPhong: initial?.tenLoaiPhong ?? "",
    giaTheoGio: initial?.giaTheoGio ?? 100000,
    giaTheoNgay: initial?.giaTheoNgay ?? 500000,
    sucChua: initial?.sucChua ?? 2,
    moTa: initial?.moTa ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (initial) {
        await updateLoaiPhong(initial.maLoaiPhong, form);
        showToast("Đã cập nhật hạng phòng!");
      } else {
        await createLoaiPhong(form);
        showToast("Đã thêm hạng phòng mới!");
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={initial ? `Sửa hạng phòng: ${initial.tenLoaiPhong}` : "Thêm hạng phòng mới"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Tên hạng phòng *</label>
          <input
            className="input-field"
            placeholder="Vd: Deluxe Hướng Biển"
            value={form.tenLoaiPhong}
            onChange={(e) => setForm({ ...form, tenLoaiPhong: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Giá theo ngày *</label>
            <input
              type="number"
              min={0}
              className="input-field font-semibold"
              value={form.giaTheoNgay}
              onChange={(e) => setForm({ ...form, giaTheoNgay: Number(e.target.value) })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Giá theo giờ *</label>
            <input
              type="number"
              min={0}
              className="input-field font-semibold"
              value={form.giaTheoGio}
              onChange={(e) => setForm({ ...form, giaTheoGio: Number(e.target.value) })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Sức chứa</label>
            <input
              type="number"
              min={1}
              className="input-field"
              value={form.sucChua ?? ""}
              onChange={(e) => setForm({ ...form, sucChua: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Mô tả tiện nghi</label>
          <textarea
            className="input-field min-h-[90px]"
            placeholder="Mô tả diện tích, giường, tiện ích đi kèm..."
            value={form.moTa}
            onChange={(e) => setForm({ ...form, moTa: e.target.value })}
          />
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Huỷ
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={15} className="animate-spin" />}
            Lưu hạng phòng
          </button>
        </div>
      </form>
    </Modal>
  );
}
