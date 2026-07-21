import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import DashboardLayout, { ROLE_LABELS } from "../components/DashboardLayout";
import { useAuth } from "../auth/AuthContext";
import { getMyProfile, updateMyProfile } from "../api/profileApi";
import { ApiClientError } from "../api/client";
import type { UserProfile } from "../types/auth";
import {
  User,
  Mail,
  Phone,
  CreditCard,
  Briefcase,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  KeyRound,
} from "lucide-react";

interface ProfileFormState {
  hoTen: string;
  email: string;
  soDienThoai: string;
}

const emptyForm: ProfileFormState = { hoTen: "", email: "", soDienThoai: "" };

export default function ProfilePage() {
  const { session } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState<ProfileFormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getMyProfile();
        if (!mounted) return;
        setProfile(data);
        setForm({ hoTen: data.hoTen, email: data.email, soDienThoai: data.soDienThoai });
      } catch (err) {
        if (!mounted) return;
        const msg = err instanceof ApiClientError ? err.message : "Không thể tải hồ sơ cá nhân, vui lòng thử lại.";
        setError(msg);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const updated = await updateMyProfile(form);
      setProfile(updated);
      setSuccess("Cập nhật hồ sơ thành công!");
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  const initialChar = session?.username ? session.username.charAt(0).toUpperCase() : "U";
  const roleLabel = session ? ROLE_LABELS[session.role] : "";

  return (
    <DashboardLayout title="Hồ sơ cá nhân">
      <div className="max-w-xl mx-auto py-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="bg-white rounded-sm border border-gray-100 shadow-luxury overflow-hidden">
          {/* Header */}
          <div className="bg-navy p-10 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 diagonal-stripes pointer-events-none" />
            <div className="relative z-10 flex items-center gap-6">
              <div
                className="w-16 h-16 rounded-full bg-gold flex items-center justify-center text-navy font-bold text-2xl shadow-lg shadow-gold/20 shrink-0"
                aria-hidden="true"
              >
                {initialChar}
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="text-3xl font-serif text-gold truncate">{session?.username}</h3>
                <p className="text-white/40 text-xs font-light uppercase tracking-widest leading-relaxed">
                  {roleLabel} • Thông tin thành viên
                </p>
              </div>
            </div>
          </div>

          <div className="p-10 space-y-8">
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-10 text-gray-400 text-sm">
                <Loader2 className="animate-spin" size={18} />
                Đang tải hồ sơ...
              </div>
            ) : (
              <>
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
                    <label
                      htmlFor="profile-hoTen"
                      className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 transition-colors group-focus-within/field:text-gold"
                    >
                      Họ và tên
                    </label>
                    <div className="relative">
                      <input
                        id="profile-hoTen"
                        type="text"
                        placeholder="Nhập họ và tên đầy đủ"
                        className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm focus:outline-none focus:border-gold transition-all"
                        value={form.hoTen}
                        onChange={(e) => setForm((prev) => ({ ...prev, hoTen: e.target.value }))}
                        required
                      />
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-gold transition-colors" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2 group/field">
                      <label
                        htmlFor="profile-email"
                        className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 transition-colors group-focus-within/field:text-gold"
                      >
                        Email (tên đăng nhập)
                      </label>
                      <div className="relative">
                        <input
                          id="profile-email"
                          type="email"
                          placeholder="email@example.com"
                          className="w-full bg-gray-100 border border-gray-100 p-4 pl-12 rounded-sm text-sm text-gray-500 cursor-not-allowed"
                          value={form.email}
                          disabled
                          readOnly
                          title="Email là tên đăng nhập, không thể thay đổi tại đây. Vui lòng liên hệ Admin nếu cần hỗ trợ."
                        />
                        <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                      </div>
                      <p className="text-[10px] text-gray-400 ml-1 leading-relaxed">
                        Email là tên đăng nhập, không thể thay đổi tại đây.
                      </p>
                    </div>

                    <div className="space-y-2 group/field">
                      <label
                        htmlFor="profile-sdt"
                        className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1 transition-colors group-focus-within/field:text-gold"
                      >
                        Số điện thoại
                      </label>
                      <div className="relative">
                        <input
                          id="profile-sdt"
                          type="tel"
                          placeholder="09xx xxx xxx"
                          className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm focus:outline-none focus:border-gold transition-all"
                          value={form.soDienThoai}
                          onChange={(e) => setForm((prev) => ({ ...prev, soDienThoai: e.target.value }))}
                          required
                        />
                        <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-gold transition-colors" />
                      </div>
                    </div>
                  </div>

                  {(profile?.cmndCccd || profile?.chucVu) && (
                    <>
                      <div className="h-px w-full bg-gray-50" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {profile?.cmndCccd && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Số CMND/CCCD</span>
                            <div className="relative">
                              <div className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm text-gray-500">
                                {profile.cmndCccd}
                              </div>
                              <CreditCard size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                            </div>
                          </div>
                        )}
                        {profile?.chucVu && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-navy uppercase tracking-widest ml-1">Chức vụ</span>
                            <div className="relative">
                              <div className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-sm text-sm text-gray-500">
                                {profile.chucVu}
                              </div>
                              <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  <button
                    className="w-full bg-navy text-white font-bold py-5 rounded-sm hover:bg-gold hover:text-navy transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3 group"
                    type="submit"
                    disabled={saving}
                  >
                    {saving && <Loader2 className="animate-spin" size={14} />}
                    {saving ? "Đang lưu hồ sơ..." : "Lưu thay đổi"}
                    <ChevronRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </button>
                </form>

                <Link
                  to="/doi-mat-khau"
                  className="flex items-center justify-center gap-2 text-xs font-semibold text-navy/60 hover:text-gold transition-colors pt-2"
                >
                  <KeyRound size={14} />
                  Đổi mật khẩu tài khoản
                </Link>
              </>
            )}
          </div>
        </div>

        <p className="mt-8 text-center text-[9px] text-gray-300 uppercase tracking-[0.4em] font-light">
          Heritage Boutique • Member Profile
        </p>
      </div>
    </DashboardLayout>
  );
}
