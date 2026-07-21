import { useEffect, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { createDichVu, deleteDichVu, listDichVu, updateDichVu } from "../../api/phongApi";
import { ApiClientError } from "../../api/client";
import type { DichVu, DichVuRequest } from "../../types/auth";
import { IconPlus, IconEdit, IconTrash } from "../../components/Icons";
import { Loader2, AlertCircle, Sparkles, HandPlatter } from "lucide-react";

function formatTien(n: number): string {
  return n.toLocaleString("vi-VN") + " đ";
}

type ModalMode = { type: "create" } | { type: "edit"; dv: DichVu } | null;

export default function DichVuManagement() {
  const [items, setItems] = useState<DichVu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalMode>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listDichVu());
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Không tải được danh sách dịch vụ.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(dv: DichVu) {
    if (!confirm(`Xoá dịch vụ "${dv.tenDichVu}"?`)) return;
    try {
      await deleteDichVu(dv.maDV);
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Không thể xoá dịch vụ này.");
    }
  }

  return (
    <DashboardLayout title="Quản lý Dịch vụ">
      <div className="space-y-10 pb-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-gold mb-2">
              <Sparkles size={16} />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Royal Service Catalog</span>
            </div>
            <h3 className="text-4xl font-serif text-navy mb-2">Dịch vụ đi kèm</h3>
            <p className="text-gray-500 font-light leading-relaxed">
              Ăn uống, giặt ủi, đưa đón... — danh mục dịch vụ cộng thêm vào hoá đơn lưu trú của khách.
            </p>
          </div>
          <button
            className="px-8 py-3.5 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-sm hover:bg-gold hover:text-navy transition-all flex items-center gap-3 shadow-2xl shadow-navy/20 active:scale-95"
            onClick={() => setModal({ type: "create" })}
          >
            <IconPlus size={18} />
            Thêm dịch vụ mới
          </button>
        </div>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-sm flex items-center gap-3 animate-in fade-in">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full py-32 text-center text-gray-300 font-serif italic text-xl tracking-widest uppercase animate-pulse">
              Đang tải danh mục...
            </div>
          ) : items.length === 0 ? (
            <div className="col-span-full py-40 text-center text-gray-400 font-light italic text-lg">
              Chưa có dịch vụ nào. Bấm "Thêm dịch vụ mới" để bắt đầu.
            </div>
          ) : (
            items.map((dv) => (
              <div
                key={dv.maDV}
                className="bg-white rounded-sm border border-gray-100 shadow-sm overflow-hidden group hover:shadow-2xl transition-all duration-700 border-b-4 border-b-gold/30 flex flex-col h-full animate-in fade-in zoom-in-95 duration-500"
              >
                <div className="p-10 space-y-6 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-14 h-14 rounded-full bg-gold/5 border border-gold/10 flex items-center justify-center group-hover:bg-navy group-hover:border-navy transition-all duration-700">
                      <HandPlatter size={22} className="text-gold" />
                    </div>
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
                      <button
                        onClick={() => setModal({ type: "edit", dv })}
                        className="p-2.5 text-navy bg-gray-50 hover:bg-gold hover:text-navy rounded-sm transition-all shadow-sm"
                      >
                        <IconEdit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(dv)}
                        className="p-2.5 text-danger bg-danger/5 hover:bg-danger hover:text-white rounded-sm transition-all shadow-sm"
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </div>

                  <h5 className="text-2xl font-serif text-navy group-hover:text-gold transition-colors duration-500">
                    {dv.tenDichVu}
                  </h5>

                  <div className="py-4 border-y border-gray-50">
                    <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest block mb-1">Đơn giá</span>
                    <p className="text-2xl font-bold text-navy font-serif tracking-tight">{formatTien(dv.donGia)}</p>
                  </div>

                  <p className="text-sm text-gray-500 font-light leading-relaxed italic line-clamp-3">
                    {dv.moTa || "Chưa có mô tả chi tiết cho dịch vụ này."}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {modal?.type === "create" && (
        <DichVuFormModal title="Thêm dịch vụ mới" onClose={() => setModal(null)} onSaved={load} />
      )}
      {modal?.type === "edit" && (
        <DichVuFormModal
          title={`Chi tiết dịch vụ: ${modal.dv.tenDichVu}`}
          initial={modal.dv}
          onClose={() => setModal(null)}
          onSaved={load}
        />
      )}
    </DashboardLayout>
  );
}

function DichVuFormModal({
  title,
  initial,
  onClose,
  onSaved,
}: {
  title: string;
  initial?: DichVu;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<DichVuRequest>({
    tenDichVu: initial?.tenDichVu ?? "",
    donGia: initial?.donGia ?? 0,
    moTa: initial?.moTa ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (initial) await updateDichVu(initial.maDV, form);
      else await createDichVu(form);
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
        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-sm text-danger text-xs italic flex items-center gap-3">
            <AlertCircle size={14} /> {error}
          </div>
        )}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Tên dịch vụ</label>
          <input
            className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-serif text-lg"
            placeholder="Vd: Giặt ủi nhanh"
            value={form.tenDichVu}
            onChange={(e) => setForm({ ...form, tenDichVu: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Đơn giá (đ)</label>
          <input
            type="number"
            min={0}
            className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold font-bold"
            value={form.donGia}
            onChange={(e) => setForm({ ...form, donGia: Number(e.target.value) })}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Mô tả (tuỳ chọn)</label>
          <textarea
            className="w-full bg-gray-50 border border-gray-100 p-3 rounded-sm text-sm focus:outline-none focus:border-gold min-h-[100px] leading-relaxed italic"
            placeholder="Mô tả ngắn về dịch vụ..."
            value={form.moTa}
            onChange={(e) => setForm({ ...form, moTa: e.target.value })}
          />
        </div>
        <button
          className="w-full bg-navy text-white font-bold py-4 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3"
          type="submit"
          disabled={saving}
        >
          {saving && <Loader2 className="animate-spin" size={14} />}
          Lưu dịch vụ
        </button>
      </form>
    </Modal>
  );
}
