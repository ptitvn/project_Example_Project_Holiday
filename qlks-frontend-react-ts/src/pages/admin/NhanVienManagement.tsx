import { useEffect, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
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
  IconEdit,
  IconTrash,
  IconLock,
  IconUnlock,
} from "../../components/Icons";
import { 
  Loader2, 
  Mail, 
  Phone, 
  ShieldCheck, 
  ShieldAlert, 
  Briefcase,
  AlertCircle,
  Search,
  Filter,
  UserPlus,
  ChevronRight,
  User
} from "lucide-react";

const VAI_TRO_LABEL: Record<string, string> = { 
  LETAN: "Lễ tân", 
  ADMIN: "Quản trị viên" 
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
  const [items, setItems] = useState<NhanVien[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalMode>(null);
  const [searchTerm, setSearchTerm] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listNhanVien());
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách nhân viên.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filteredItems = items.filter(nv => 
    nv.hoTen.toLowerCase().includes(searchTerm.toLowerCase()) || 
    nv.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function handleToggleLock(nv: NhanVien) {
    try {
      if (nv.trangThai === "ACTIVE") {
        await lockNhanVien(nv.maNV);
      } else {
        await unlockNhanVien(nv.maNV);
      }
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Thao tác thất bại.");
    }
  }

  async function handleDelete(nv: NhanVien) {
    if (!confirm(`Xoá tài khoản nhân viên "${nv.hoTen}"? Hành động này không thể hoàn tác.`)) return;
    try {
      await deleteNhanVien(nv.maNV);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể xoá nhân viên này.");
    }
  }

  return (
    <DashboardLayout title="Quản lý Nhân sự">
      <div className="space-y-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-left-4 duration-700">
          <div>
            <h3 className="text-4xl font-serif text-navy mb-2">Đội ngũ Nhân sự</h3>
            <p className="text-gray-500 font-light max-w-xl italic">
              Quản lý danh sách, cấp quyền và bảo mật tài khoản cho đội ngũ vận hành hệ thống Heritage Boutique & Spa.
            </p>
          </div>
          <button 
            className="px-8 py-3.5 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all flex items-center gap-3 shadow-2xl shadow-navy/20 active:scale-95 group"
            onClick={() => setModal({ type: "create" })}
          >
            <UserPlus size={16} />
            Thêm nhân sự mới
            <ChevronRight size={14} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 rounded-sm border border-gray-100 shadow-sm">
          <div className="relative min-w-[320px] flex-1">
             <input
               placeholder="Tìm kiếm theo tên hoặc email..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-gray-100 rounded-sm text-sm focus:outline-none focus:border-gold transition-all placeholder:text-gray-300 font-light"
             />
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
          </div>
          <div className="flex items-center gap-4">
             <div className="px-4 py-3 bg-gray-50/50 border border-gray-100 rounded-sm text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Filter size={12} />
                Lọc theo vai trò
             </div>
             <div className="h-8 w-px bg-gray-100 mx-2" />
             <span className="text-[10px] font-bold text-navy uppercase tracking-widest">
                Tổng số: <span className="text-gold">{filteredItems.length}</span>
             </span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3 animate-in fade-in">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* Modern Table */}
        <div className="bg-white rounded-sm border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-500 pb-20">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 text-gray-400 uppercase text-[9px] font-bold tracking-[0.2em] border-b border-gray-100">
              <tr>
                <th className="px-8 py-6">Nhân sự</th>
                <th className="px-8 py-6">Liên hệ</th>
                <th className="px-8 py-6">Vị trí & Chức vụ</th>
                <th className="px-8 py-6">Trạng thái</th>
                <th className="px-8 py-6 text-right">Quản lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                   <td colSpan={5} className="px-8 py-32">
                      <div className="flex flex-col items-center gap-4 text-gray-300 font-serif italic">
                         <Loader2 className="animate-spin" size={32} />
                         <span className="tracking-widest uppercase">Đang đồng bộ dữ liệu...</span>
                      </div>
                   </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                   <td colSpan={5} className="px-8 py-32 text-center text-gray-300 font-serif italic text-lg tracking-widest">
                      Không tìm thấy nhân sự phù hợp.
                   </td>
                </tr>
              ) : filteredItems.map((nv) => (
                <tr key={nv.maNV} className="hover:bg-cream/30 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-navy text-gold flex items-center justify-center font-serif font-bold text-xl border border-gold/20 shadow-md">
                         {nv.hoTen.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-navy font-serif text-lg tracking-tight">{nv.hoTen}</span>
                        <div className="flex items-center gap-1.5">
                           {nv.vaiTro === 'ADMIN' ? <ShieldCheck size={10} className="text-gold" /> : <ShieldAlert size={10} className="text-navy/40" />}
                           <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{VAI_TRO_LABEL[nv.vaiTro]}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1.5">
                       <div className="flex items-center gap-2 text-gray-500">
                          <Mail size={12} className="text-gold/50" />
                          <span className="text-xs font-medium">{nv.email}</span>
                       </div>
                       <div className="flex items-center gap-2 text-gray-500">
                          <Phone size={12} className="text-gold/50" />
                          <span className="text-xs font-medium">{nv.soDienThoai || "Chưa cập nhật"}</span>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-navy/70">
                       <Briefcase size={14} className="text-gold" />
                       <span className="text-sm font-medium">{nv.chucVu || "Cán bộ nhân viên"}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <StatusPill status={nv.trangThai} />
                  </td>
                  <td className="px-8 py-6 text-right opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setModal({ type: "edit", nv })} className="p-2.5 bg-navy/5 text-navy hover:bg-navy hover:text-white rounded-sm transition-all shadow-sm" title="Sửa thông tin">
                        <IconEdit size={14} />
                      </button>
                      <button onClick={() => handleToggleLock(nv)} className="p-2.5 bg-gold/5 text-gold hover:bg-gold hover:text-navy rounded-sm transition-all shadow-sm" title={nv.trangThai === "ACTIVE" ? "Khoá" : "Mở khoá"}>
                        {nv.trangThai === "ACTIVE" ? <IconLock size={14} /> : <IconUnlock size={14} />}
                      </button>
                      <button onClick={() => handleDelete(nv)} className="p-2.5 bg-danger/5 text-danger hover:bg-danger hover:text-white rounded-sm transition-all shadow-sm" title="Xoá vĩnh viễn">
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal?.type === "create" && (
        <CreateNhanVienModal onClose={() => setModal(null)} onSaved={load} />
      )}
      {modal?.type === "edit" && (
        <EditNhanVienModal nv={modal.nv} onClose={() => setModal(null)} onSaved={load} />
      )}
    </DashboardLayout>
  );
}

function StatusPill({ status }: { status: "ACTIVE" | "LOCKED" }) {
  return (
    <span className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
      status === 'ACTIVE' 
        ? 'bg-success/5 text-success border-success/20' 
        : 'bg-danger/5 text-danger border-danger/20'
    }`}>
      {status === 'ACTIVE' ? 'Đang hoạt động' : 'Tài khoản khoá'}
    </span>
  );
}

/* --- MODALS --- */

function CreateNhanVienModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<CreateNhanVienRequest>(EMPTY_CREATE);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await createNhanVien(form);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Tạo nhân viên thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Thiết lập Nhân sự mới" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-8 pt-6">
        {error && <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-xs italic flex items-center gap-3"><AlertCircle size={14} /> {error}</div>}
        
        <div className="space-y-2">
           <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Họ tên nhân sự</label>
           <div className="relative">
              <input className="w-full bg-gray-50 border border-gray-100 p-3 pl-10 rounded-sm text-sm focus:outline-none focus:border-gold font-serif text-lg" placeholder="Nhập tên đầy đủ..." value={form.hoTen} onChange={(e) => setForm({ ...form, hoTen: e.target.value })} required />
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Email định danh</label>
              <input type="email" className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="name@hotel.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Mật khẩu tạm thời</label>
              <input type="password" className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="Tối thiểu 6 ký tự" minLength={6} value={form.matKhau} onChange={(e) => setForm({ ...form, matKhau: e.target.value })} required />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 text-gold">Vai trò hệ thống</label>
            <select className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-medium" value={form.vaiTro} onChange={(e) => setForm({ ...form, vaiTro: e.target.value as "LETAN" | "ADMIN" })}>
              <option value="LETAN">Nhân viên Lễ tân (Front Desk)</option>
              <option value="ADMIN">Quản trị viên (Executive)</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Số điện thoại</label>
            <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="09xx xxx xxx" value={form.soDienThoai} onChange={(e) => setForm({ ...form, soDienThoai: e.target.value })} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Chức vụ công tác</label>
          <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold" placeholder="Vd: Quản lý sảnh, Lễ tân ca tối..." value={form.chucVu} onChange={(e) => setForm({ ...form, chucVu: e.target.value })} />
        </div>

        <button className="w-full bg-navy text-white font-bold py-5 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3" type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" size={14} />}
          {saving ? "Đang xử lý hồ sơ..." : "Khởi tạo tài khoản nhân sự"}
        </button>
      </form>
    </Modal>
  );
}

function EditNhanVienModal({ nv, onClose, onSaved }: { nv: NhanVien; onClose: () => void; onSaved: () => void }) {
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
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Cập nhật thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={`Hồ sơ Nhân sự: ${nv.email}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-8 pt-6">
        {error && <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-xs italic flex items-center gap-3"><AlertCircle size={14} /> {error}</div>}
        
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Họ tên nhân viên</label>
          <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-serif text-lg font-bold text-navy" value={form.hoTen} onChange={(e) => setForm({ ...form, hoTen: e.target.value })} required />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Số điện thoại liên hệ</label>
              <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-medium" placeholder="0xxxxxxxxx" value={form.soDienThoai} onChange={(e) => setForm({ ...form, soDienThoai: e.target.value })} />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Chức vụ hiện tại</label>
              <input className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-medium" value={form.chucVu} onChange={(e) => setForm({ ...form, chucVu: e.target.value })} />
           </div>
        </div>

        <div className="pt-6 border-t border-gray-50">
           <button className="w-full bg-navy text-white font-bold py-5 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3" type="submit" disabled={saving}>
             {saving && <Loader2 className="animate-spin" size={14} />}
             {saving ? "Đang lưu thay đổi..." : "Cập nhật hồ sơ nhân sự"}
           </button>
        </div>
      </form>
    </Modal>
  );
}
