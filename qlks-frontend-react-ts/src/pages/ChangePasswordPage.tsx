import { useState, type FormEvent } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { changePassword } from "../api/adminApi";
import { ApiClientError } from "../api/client";
import { Lock, Loader2, AlertCircle, CheckCircle2, ShieldCheck, ChevronRight } from "lucide-react";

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
      const msg = err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout title="Bảo mật Tài khoản">
      <div className="max-w-xl mx-auto py-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="bg-white rounded-sm border border-gray-100 shadow-luxury overflow-hidden group">
          {/* Header */}
          <div className="bg-navy p-10 text-white relative overflow-hidden">
             <div className="absolute inset-0 opacity-10 diagonal-stripes pointer-events-none" />
             <div className="relative z-10 flex items-center justify-between">
                <div className="space-y-2">
                   <h3 className="text-3xl font-serif text-gold">Cập nhật Mật mã</h3>
                   <p className="text-white/40 text-xs font-light uppercase tracking-widest leading-relaxed">Secure Access Management</p>
                </div>
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                   <ShieldCheck size={32} className="text-gold" />
                </div>
             </div>
          </div>

          <div className="p-10 space-y-8">
            <p className="text-gray-400 font-light italic text-sm text-center leading-relaxed">
               "Để bảo mật thông tin tối đa, chúng tôi khuyến nghị quý khách nên thay đổi mật khẩu định kỳ 3 tháng một lần."
            </p>

            {error && (
              <div className="p-4 bg-danger/5 border border-danger/10 rounded-sm text-danger text-xs flex items-center gap-3 animate-in shake-in-1">
                <AlertCircle size={16} /> {error}
              </div>
            )}
            
            {success && (
              <div className="p-4 bg-success/5 border border-success/10 rounded-sm text-success text-xs flex items-center gap-3 animate-in zoom-in-95">
                <CheckCircle2 size={16} /> {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-2 group/field">
                <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 transition-colors group-focus-within/field:text-gold">Mật khẩu hiện tại</label>
                <div className="relative">
                   <input
                     type="password"
                     placeholder="Nhập mật khẩu đang sử dụng"
                     className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm focus:outline-none focus:border-gold transition-all"
                     value={matKhauCu}
                     onChange={(e) => setMatKhauCu(e.target.value)}
                     required
                   />
                   <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-gold transition-colors" />
                </div>
              </div>

              <div className="h-px w-full bg-gray-50" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2 group/field">
                  <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 transition-colors group-focus-within/field:text-gold">Mật khẩu mới</label>
                  <div className="relative">
                     <input
                       type="password"
                       placeholder="Tối thiểu 6 ký tự"
                       className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm focus:outline-none focus:border-gold transition-all"
                       value={matKhauMoi}
                       onChange={(e) => setMatKhauMoi(e.target.value)}
                       required
                       minLength={6}
                     />
                     <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-gold transition-colors" />
                  </div>
                </div>
                
                <div className="space-y-2 group/field">
                  <label className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 transition-colors group-focus-within/field:text-gold">Xác nhận</label>
                  <div className="relative">
                     <input
                       type="password"
                       placeholder="Nhập lại mật khẩu mới"
                       className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm focus:outline-none focus:border-gold transition-all"
                       value={xacNhan}
                       onChange={(e) => setXacNhan(e.target.value)}
                       required
                     />
                     <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-gold transition-colors" />
                  </div>
                </div>
              </div>

              <button 
                className="w-full bg-navy text-white font-bold py-5 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3 group" 
                type="submit" 
                disabled={loading}
              >
                {loading && <Loader2 className="animate-spin" size={14} />}
                {loading ? "Đang xác thực bảo mật..." : "Xác nhận cập nhật mật mã"}
                <ChevronRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </div>
        </div>

        <p className="mt-8 text-center text-[9px] text-gray-300 uppercase tracking-[0.4em] font-light">
          Heritage Boutique • Identity Access Management
        </p>
      </div>
    </DashboardLayout>
  );
}
