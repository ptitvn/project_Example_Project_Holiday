import { useEffect, useMemo, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import {
  createNhanVien,
  deleteNhanVien,
  listNhanVien,
  lockNhanVien,
  unlockNhanVien,
  updateNhanVien,
} from "../../api/adminApi";
import { ApiClientError } from "../../api/client";
import type { CreateNhanVienRequest, NhanVien, UpdateNhanVienRequest } from "../../types/auth";
import {
  AlertCircle,
  Edit2,
  Loader2,
  Lock,
  Mail,
  Phone,
  Search,
  Trash2,
  Unlock,
  UserPlus,
} from "lucide-react";

const VAI_TRO_LABEL: Record<string, string> = {
  LETAN: "Lễ tân",
  ADMIN: "Quản trị viên",
};

type ModalMode = { type: "create" } | { type: "edit"; nv: NhanVien } | null;

const EMPTY_CREATE: CreateNhanVienRequest = {
  email: "",
  matKhau: "",
  vaiTro: "LETAN",
  hoTen: "",
  soDienThoai: "",
  chucVu: "",
};

export default function NhanVienManagement() {
  const { showToast } = useToast();
  const [items, setItems] = useState<NhanVien[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "LETAN">("ALL");

  async function load() {
    setLoading(true);
    try {
      setItems(await listNhanVien());
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tải được danh sách nhân viên.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredItems = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    return items.filter((nv) => {
      if (roleFilter !== "ALL" && nv.vaiTro !== roleFilter) return false;
      if (!kw) return true;
      return (
        nv.hoTen.toLowerCase().includes(kw) ||
        nv.email.toLowerCase().includes(kw) ||
        (nv.soDienThoai && nv.soDienThoai.includes(kw))
      );
    });
  }, [items, searchTerm, roleFilter]);

  async function handleToggleLock(nv: NhanVien) {
    try {
      if (nv.trangThai === "ACTIVE") {
        await lockNhanVien(nv.maNV);
        showToast(`Đã khoá tài khoản ${nv.hoTen}.`);
      } else {
        await unlockNhanVien(nv.maNV);
        showToast(`Đã mở khoá tài khoản ${nv.hoTen}.`);
      }
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Thao tác thất bại.", "error");
    }
  }

  async function handleDelete(nv: NhanVien) {
    if (!confirm(`Xoá nhân sự "${nv.hoTen}"? Hành động này không thể hoàn tác.`)) return;
    try {
      await deleteNhanVien(nv.maNV);
      showToast(`Đã xoá nhân sự ${nv.hoTen}.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xoá nhân sự này.", "error");
    }
  }

  return (
    <DashboardLayout
      title="Quản lý Nhân sự & Phân quyền"
      subtitle="Tạo tài khoản Lễ tân / Quản trị viên, cập nhật thông tin và khoá/mở quyền truy cập"
    >
      <div className="space-y-6">
        {/* Toolbar */}
        <div className="card-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Tìm theo tên, email, SĐT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-9 py-2"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "ALL" | "ADMIN" | "LETAN")}
              className="input-field py-2 w-auto"
            >
              <option value="ALL">Tất cả vai trò ({items.length})</option>
              <option value="LETAN">Lễ tân</option>
              <option value="ADMIN">Quản trị viên</option>
            </select>
          </div>

          <button onClick={() => setModal({ type: "create" })} className="btn-primary py-2 shrink-0">
            <UserPlus size={16} /> Thêm nhân sự
          </button>
        </div>

        {/* Table */}
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Nhân sự</th>
                  <th className="px-5 py-3.5">Liên hệ</th>
                  <th className="px-5 py-3.5">Vai trò & Chức vụ</th>
                  <th className="px-5 py-3.5">Trạng thái</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-slate-400">
                      <Loader2 className="animate-spin inline-block mr-2" size={22} />
                      Đang tải danh sách nhân sự...
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-slate-400 text-sm">
                      Không tìm thấy nhân sự phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((nv) => (
                    <tr key={nv.maNV} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-navy text-gold font-bold text-sm flex items-center justify-center shrink-0">
                            {nv.hoTen.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-navy">{nv.hoTen}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <Mail size={12} className="text-slate-400" /> {nv.email}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone size={12} className="text-slate-400" /> {nv.soDienThoai || "Chưa cập nhật"}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <span className="font-semibold text-navy block">{VAI_TRO_LABEL[nv.vaiTro]}</span>
                        <span className="text-slate-500">{nv.chucVu || "Nhân viên"}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            nv.trangThai === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-600 border-red-200"
                          }`}
                        >
                          {nv.trangThai === "ACTIVE" ? "Đang hoạt động" : "Đã khoá"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setModal({ type: "edit", nv })}
                            className="btn-secondary py-1.5 px-2.5 text-xs"
                          >
                            <Edit2 size={13} /> Sửa
                          </button>
                          <button
                            onClick={() => handleToggleLock(nv)}
                            className="btn-secondary py-1.5 px-2.5 text-xs"
                            title={nv.trangThai === "ACTIVE" ? "Khoá tài khoản" : "Mở khoá"}
                          >
                            {nv.trangThai === "ACTIVE" ? (
                              <>
                                <Lock size={13} className="text-amber-600" /> Khoá
                              </>
                            ) : (
                              <>
                                <Unlock size={13} className="text-emerald-600" /> Mở
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(nv)}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                            title="Xoá nhân sự"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal?.type === "create" && (
        <CreateNhanVienModal
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
      {modal?.type === "edit" && (
        <EditNhanVienModal
          nv={modal.nv}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
    </DashboardLayout>
  );
}

function CreateNhanVienModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { showToast } = useToast();
  const [form, setForm] = useState<CreateNhanVienRequest>(EMPTY_CREATE);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await createNhanVien(form);
      showToast("Đã tạo tài khoản nhân sự thành công!");
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Tạo nhân viên thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Thêm nhân sự mới" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Họ và tên *</label>
          <input
            className="input-field"
            placeholder="Nguyễn Văn B"
            value={form.hoTen}
            onChange={(e) => setForm({ ...form, hoTen: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Email đăng nhập *</label>
            <input
              type="email"
              className="input-field"
              placeholder="letan2@qlks.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Mật khẩu khởi tạo *</label>
            <input
              type="password"
              minLength={6}
              className="input-field"
              placeholder="Tối thiểu 6 ký tự"
              value={form.matKhau}
              onChange={(e) => setForm({ ...form, matKhau: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Vai trò hệ thống *</label>
            <select
              className="input-field"
              value={form.vaiTro}
              onChange={(e) => setForm({ ...form, vaiTro: e.target.value as "LETAN" | "ADMIN" })}
            >
              <option value="LETAN">Lễ tân</option>
              <option value="ADMIN">Quản trị viên</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Số điện thoại *</label>
            <input
              className="input-field"
              placeholder="0912345678"
              value={form.soDienThoai}
              onChange={(e) => setForm({ ...form, soDienThoai: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Chức vụ</label>
          <input
            className="input-field"
            placeholder="Vd: Lễ tân ca sáng"
            value={form.chucVu}
            onChange={(e) => setForm({ ...form, chucVu: e.target.value })}
          />
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Huỷ
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={15} className="animate-spin" />}
            Tạo tài khoản
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EditNhanVienModal({
  nv,
  onClose,
  onSaved,
}: {
  nv: NhanVien;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<UpdateNhanVienRequest>({
    hoTen: nv.hoTen,
    soDienThoai: nv.soDienThoai || "",
    chucVu: nv.chucVu || "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateNhanVien(nv.maNV, form);
      showToast("Đã cập nhật thông tin nhân sự!");
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Cập nhật thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={`Chỉnh sửa nhân sự: ${nv.email}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Họ và tên *</label>
          <input
            className="input-field"
            value={form.hoTen}
            onChange={(e) => setForm({ ...form, hoTen: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Số điện thoại *</label>
            <input
              className="input-field"
              value={form.soDienThoai}
              onChange={(e) => setForm({ ...form, soDienThoai: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Chức vụ</label>
            <input
              className="input-field"
              value={form.chucVu}
              onChange={(e) => setForm({ ...form, chucVu: e.target.value })}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Huỷ
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={15} className="animate-spin" />}
            Lưu thay đổi
          </button>
        </div>
      </form>
    </Modal>
  );
}
