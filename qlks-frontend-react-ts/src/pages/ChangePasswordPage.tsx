import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { changePassword } from "../api/adminApi";
import { ApiClientError } from "../api/client";
import { Lock, Loader2, AlertCircle, CheckCircle2, ShieldCheck, ArrowLeft } from "lucide-react";

export default function ChangePasswordPage() {
  const [matKhauCu, setMatKhauCu] = useState("");
  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [xacNhan, setXacNhan] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (matKhauMoi.length < 6) {
      setError("Mật khẩu mới tối thiểu 6 ký tự.");
      return;
    }
    if (matKhauMoi !== xacNhan) {
      setError("Xác nhận mật khẩu mới không khớp.");
      return;
    }
    if (matKhauMoi === matKhauCu) {
      setError("Mật khẩu mới không được trùng mật khẩu cũ.");
      return;
    }

    setLoading(true);
    try {
      await changePassword({ matKhauCu, matKhauMoi });
      setSuccess("Đổi mật khẩu thành công!");
      setMatKhauCu("");
      setMatKhauMoi("");
      setXacNhan("");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout title="Đổi mật khẩu" subtitle="Cập nhật mật khẩu bảo vệ tài khoản">
      <div className="max-w-lg mx-auto py-6">
        <div className="card-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy/8 text-navy flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Thay đổi mật khẩu</h2>
                <p className="text-xs text-slate-500">Mật khẩu mới cần tối thiểu 6 ký tự</p>
              </div>
            </div>
            <Link to="/ho-so" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy">
              <ArrowLeft size={14} /> Hồ sơ
            </Link>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle size={17} /> {error}
            </div>
          )}

          {success && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm flex items-center gap-2.5">
              <CheckCircle2 size={17} /> {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Mật khẩu hiện tại</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Nhập mật khẩu đang dùng"
                  className="input-field pl-10"
                  value={matKhauCu}
                  onChange={(e) => setMatKhauCu(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Mật khẩu mới</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Tối thiểu 6 ký tự"
                  className="input-field pl-10"
                  value={matKhauMoi}
                  onChange={(e) => setMatKhauMoi(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Nhập lại mật khẩu mới"
                  className="input-field pl-10"
                  value={xacNhan}
                  onChange={(e) => setXacNhan(e.target.value)}
                  required
                />
              </div>
            </div>

            <button className="btn-primary w-full py-2.5 mt-2" type="submit" disabled={loading}>
              {loading && <Loader2 className="animate-spin" size={16} />}
              {loading ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
