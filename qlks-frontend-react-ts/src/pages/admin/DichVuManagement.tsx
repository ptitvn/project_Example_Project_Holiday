import { useEffect, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { createDichVu, deleteDichVu, listDichVu, updateDichVu } from "../../api/phongApi";
import { ApiClientError } from "../../api/client";
import type { DichVu, DichVuRequest } from "../../types/auth";
import { AlertCircle, Edit2, HandPlatter, Loader2, Plus, Trash2 } from "lucide-react";

type ModalMode = { type: "create" } | { type: "edit"; dv: DichVu } | null;

export default function DichVuManagement() {
  const { showToast } = useToast();
  const [items, setItems] = useState<DichVu[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);

  async function load() {
    setLoading(true);
    try {
      setItems(await listDichVu());
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tải được danh sách dịch vụ.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete(dv: DichVu) {
    if (!confirm(`Xoá dịch vụ "${dv.tenDichVu}"?`)) return;
    try {
      await deleteDichVu(dv.maDV);
      showToast(`Đã xoá dịch vụ "${dv.tenDichVu}".`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xoá dịch vụ đã được sử dụng.", "error");
    }
  }

  return (
    <DashboardLayout
      title="Danh mục Dịch vụ đi kèm"
      subtitle="Các dịch vụ ăn uống, giặt ủi, Spa, đưa đón để Lễ tân cộng vào hoá đơn phòng"
    >
      <div className="space-y-6">
        <div className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-navy">Tổng cộng {items.length} dịch vụ đang phục vụ</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lễ tân có thể chọn nhanh các dịch vụ này ngay tại màn hình Check-in/Check-out của từng phòng.
            </p>
          </div>
          <button onClick={() => setModal({ type: "create" })} className="btn-primary shrink-0">
            <Plus size={16} /> Thêm dịch vụ mới
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center text-slate-400">
            <Loader2 className="animate-spin" size={28} />
          </div>
        ) : items.length === 0 ? (
          <div className="card-surface py-16 text-center text-slate-400 text-sm">
            Chưa có dịch vụ nào. Bấm "Thêm dịch vụ mới" để khởi tạo.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map((dv) => (
              <div key={dv.maDV} className="card-surface p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gold/15 text-gold-hover flex items-center justify-center shrink-0">
                      <HandPlatter size={20} />
                    </div>
                    <span className="text-lg font-bold text-emerald-700">{formatVND(dv.donGia)}</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-navy">{dv.tenDichVu}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {dv.moTa || "Chưa có mô tả chi tiết."}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setModal({ type: "edit", dv })}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Edit2 size={13} /> Chỉnh sửa
                  </button>
                  <button
                    onClick={() => handleDelete(dv)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <DichVuFormModal
          initial={modal.type === "edit" ? modal.dv : undefined}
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

function DichVuFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: DichVu;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<DichVuRequest>({
    tenDichVu: initial?.tenDichVu ?? "",
    donGia: initial?.donGia ?? 50000,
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
        await updateDichVu(initial.maDV, form);
        showToast("Đã cập nhật dịch vụ!");
      } else {
        await createDichVu(form);
        showToast("Đã thêm dịch vụ mới!");
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={initial ? `Sửa dịch vụ: ${initial.tenDichVu}` : "Thêm dịch vụ mới"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Tên dịch vụ *</label>
          <input
            className="input-field"
            placeholder="Vd: Giặt ủi nhanh"
            value={form.tenDichVu}
            onChange={(e) => setForm({ ...form, tenDichVu: e.target.value })}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Đơn giá (VNĐ) *</label>
          <input
            type="number"
            min={0}
            className="input-field font-semibold"
            value={form.donGia}
            onChange={(e) => setForm({ ...form, donGia: Number(e.target.value) })}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Mô tả</label>
          <textarea
            className="input-field min-h-[85px]"
            placeholder="Mô tả chi tiết dịch vụ..."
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
            Lưu dịch vụ
          </button>
        </div>
      </form>
    </Modal>
  );
}
