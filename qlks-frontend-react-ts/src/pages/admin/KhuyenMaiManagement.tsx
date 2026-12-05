import { useEffect, useState, type FormEvent } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import Modal from "../../components/Modal";
import { useToast } from "../../components/Toast";
import { formatVND } from "../../components/FolioModal";
import { ApiClientError } from "../../api/client";
import {
  createKhuyenMai,
  deleteKhuyenMai,
  listKhuyenMaiAdmin,
  toggleKhuyenMai,
  updateKhuyenMai,
} from "../../api/adminApi";
import type { KhuyenMai, KhuyenMaiRequest } from "../../types/auth";
import { AlertCircle, Edit2, Loader2, Plus, Power, TicketPercent, Trash2 } from "lucide-react";

type ModalMode = { type: "create" } | { type: "edit"; km: KhuyenMai } | null;

function todayStr(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

export default function KhuyenMaiManagement() {
  const { showToast } = useToast();
  const [items, setItems] = useState<KhuyenMai[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);

  async function load() {
    setLoading(true);
    try {
      setItems(await listKhuyenMaiAdmin());
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không tải được danh sách khuyến mãi.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleToggle(km: KhuyenMai) {
    try {
      await toggleKhuyenMai(km.maKM);
      showToast(`Đã ${km.kichHoat ? "tạm ngưng" : "kích hoạt"} mã ${km.maCode}.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể cập nhật trạng thái.", "error");
    }
  }

  async function handleDelete(km: KhuyenMai) {
    if (!confirm(`Xoá mã khuyến mãi "${km.maCode}"?`)) return;
    try {
      await deleteKhuyenMai(km.maKM);
      showToast(`Đã xoá mã ${km.maCode}.`);
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xoá mã này.", "error");
    }
  }

  return (
    <DashboardLayout
      title="Quản lý Mã khuyến mãi & Voucher"
      subtitle="Thiết lập các mã ưu đãi giảm giá theo % hoặc số tiền khi khách quyết toán trả phòng"
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-surface p-5">
          <div>
            <h2 className="text-base font-bold text-navy">Danh sách chương trình ưu đãi ({items.length})</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Các mã đang hiệu lực sẽ hiển thị sẵn trên màn hình Check-out của Lễ tân và Cổng Khách hàng.
            </p>
          </div>
          <button onClick={() => setModal({ type: "create" })} className="btn-primary shrink-0">
            <Plus size={16} /> Tạo mã khuyến mãi
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center text-slate-400">
            <Loader2 className="animate-spin" size={28} />
          </div>
        ) : items.length === 0 ? (
          <div className="card-surface py-16 text-center text-slate-400 text-sm">
            Chưa có mã khuyến mãi nào. Bấm "Tạo mã khuyến mãi" để thêm mới.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map((km) => (
              <div key={km.maKM} className="card-surface p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-navy text-gold font-mono font-bold text-sm">
                      <TicketPercent size={15} /> {km.maCode}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        km.conHieuLuc
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}
                    >
                      {km.conHieuLuc ? "Đang hiệu lực" : km.kichHoat ? "Hết hạn / Chưa tới" : "Tạm ngưng"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-navy">{km.tenChuongTrinh}</h3>
                    {km.moTa && <p className="text-xs text-slate-500 mt-1">{km.moTa}</p>}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mức giảm:</span>
                      <strong className="text-emerald-700">
                        {km.loaiGiam === "PHAN_TRAM" ? `${km.giaTri}%` : formatVND(km.giaTri)}
                        {km.loaiGiam === "PHAN_TRAM" && km.giamToiDa ? ` (tối đa ${formatVND(km.giamToiDa)})` : ""}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Đơn tối thiểu:</span>
                      <span className="font-medium text-slate-700">{formatVND(km.donToiThieu)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Hiệu lực:</span>
                      <span className="font-medium text-slate-700">
                        {new Date(km.ngayBatDau).toLocaleDateString("vi-VN")} →{" "}
                        {new Date(km.ngayKetThuc).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleToggle(km)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                    title={km.kichHoat ? "Tạm ngưng mã" : "Kích hoạt lại"}
                  >
                    <Power size={13} className={km.kichHoat ? "text-amber-600" : "text-emerald-600"} />
                    {km.kichHoat ? "Tạm ngưng" : "Bật lại"}
                  </button>
                  <button
                    onClick={() => setModal({ type: "edit", km })}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Edit2 size={13} /> Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(km)}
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
        <KhuyenMaiFormModal
          initial={modal.type === "edit" ? modal.km : undefined}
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

function KhuyenMaiFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: KhuyenMai;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<KhuyenMaiRequest>({
    maCode: initial?.maCode ?? "",
    tenChuongTrinh: initial?.tenChuongTrinh ?? "",
    loaiGiam: initial?.loaiGiam ?? "PHAN_TRAM",
    giaTri: initial?.giaTri ?? 10,
    giamToiDa: initial?.giamToiDa ?? 200000,
    donToiThieu: initial?.donToiThieu ?? 300000,
    ngayBatDau: initial?.ngayBatDau ?? todayStr(0),
    ngayKetThuc: initial?.ngayKetThuc ?? todayStr(90),
    kichHoat: initial?.kichHoat ?? true,
    moTa: initial?.moTa ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload: KhuyenMaiRequest = {
        ...form,
        maCode: form.maCode.trim().toUpperCase(),
        giamToiDa: form.loaiGiam === "PHAN_TRAM" ? form.giamToiDa : null,
      };
      if (initial) {
        await updateKhuyenMai(initial.maKM, payload);
        showToast("Đã cập nhật mã khuyến mãi!");
      } else {
        await createKhuyenMai(payload);
        showToast("Đã tạo mã khuyến mãi mới!");
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={initial ? `Chỉnh sửa mã ${initial.maCode}` : "Tạo mã khuyến mãi mới"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Mã Code (viết liền) *</label>
            <input
              className="input-field uppercase font-mono font-bold"
              placeholder="VD: SUMMER20"
              value={form.maCode}
              onChange={(e) => setForm({ ...form, maCode: e.target.value.toUpperCase() })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Loại giảm giá</label>
            <select
              className="input-field"
              value={form.loaiGiam}
              onChange={(e) => setForm({ ...form, loaiGiam: e.target.value as "PHAN_TRAM" | "SO_TIEN" })}
            >
              <option value="PHAN_TRAM">Theo phần trăm (%)</option>
              <option value="SO_TIEN">Số tiền cố định (VNĐ)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Tên chương trình *</label>
          <input
            className="input-field"
            placeholder="Ưu đãi mùa hè giảm 20%"
            value={form.tenChuongTrinh}
            onChange={(e) => setForm({ ...form, tenChuongTrinh: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              {form.loaiGiam === "PHAN_TRAM" ? "Mức giảm (%) *" : "Số tiền giảm (đ) *"}
            </label>
            <input
              type="number"
              min={1}
              max={form.loaiGiam === "PHAN_TRAM" ? 100 : undefined}
              className="input-field font-semibold"
              value={form.giaTri}
              onChange={(e) => setForm({ ...form, giaTri: Number(e.target.value) })}
              required
            />
          </div>

          {form.loaiGiam === "PHAN_TRAM" && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Giảm tối đa (đ)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={form.giamToiDa ?? ""}
                onChange={(e) => setForm({ ...form, giamToiDa: e.target.value ? Number(e.target.value) : null })}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Đơn tối thiểu (đ)</label>
            <input
              type="number"
              min={0}
              className="input-field"
              value={form.donToiThieu}
              onChange={(e) => setForm({ ...form, donToiThieu: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Từ ngày *</label>
            <input
              type="date"
              className="input-field"
              value={form.ngayBatDau}
              onChange={(e) => setForm({ ...form, ngayBatDau: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Đến ngày *</label>
            <input
              type="date"
              className="input-field"
              value={form.ngayKetThuc}
              onChange={(e) => setForm({ ...form, ngayKetThuc: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Mô tả điều kiện</label>
          <textarea
            className="input-field min-h-[70px]"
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
            Lưu chương trình
          </button>
        </div>
      </form>
    </Modal>
  );
}
