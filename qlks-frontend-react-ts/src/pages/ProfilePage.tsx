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
  KeyRound,
  Save,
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
        setForm({ hoTen: data.hoTen, email: data.email, soDienThoai: data.soDienThoai || "" });
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof ApiClientError ? err.message : "Không thể tải hồ sơ cá nhân.");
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
      setSuccess("Đã lưu thông tin hồ sơ cá nhân!");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  const initialChar = session?.username ? session.username.charAt(0).toUpperCase() : "U";
  const roleLabel = session ? ROLE_LABELS[session.role] : "";

  return (
    <DashboardLayout title="Hồ sơ cá nhân" subtitle="Quản lý thông tin liên hệ và bảo mật tài khoản">
      <div className="max-w-2xl mx-auto py-6">
        <div className="card-surface overflow-hidden">
          <div className="bg-navy p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-full bg-gold text-navy font-bold text-xl flex items-center justify-center shrink-0">
                {initialChar}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-white truncate">{profile?.hoTen || session?.username}</h2>
                <p className="text-xs text-gold font-medium mt-0.5">
                  {roleLabel} • {session?.username}
                </p>
              </div>
            </div>
            <Link
              to="/doi-mat-khau"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors shrink-0 self-start sm:self-auto"
            >
              <KeyRound size={14} className="text-gold" />
              Đổi mật khẩu
            </Link>
          </div>

          <div className="p-6 sm:p-8">
            {loading ? (
              <div className="flex items-center justify-center gap-2.5 py-12 text-slate-500 text-sm">
                <Loader2 className="animate-spin" size={18} />
                Đang tải hồ sơ...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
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

                <div className="space-y-1.5">
                  <label htmlFor="profile-hoTen" className="block text-xs font-semibold text-slate-700">
                    Họ và tên
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="profile-hoTen"
                      type="text"
                      className="input-field pl-10"
                      value={form.hoTen}
                      onChange={(e) => setForm((prev) => ({ ...prev, hoTen: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="profile-email" className="block text-xs font-semibold text-slate-700">
                      Email (Tên đăng nhập)
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="profile-email"
                        type="email"
                        className="input-field pl-10 bg-slate-100 text-slate-500 cursor-not-allowed"
                        value={form.email}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="profile-sdt" className="block text-xs font-semibold text-slate-700">
                      Số điện thoại
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="profile-sdt"
                        type="tel"
                        placeholder="0912345678"
                        className="input-field pl-10"
                        value={form.soDienThoai}
                        onChange={(e) => setForm((prev) => ({ ...prev, soDienThoai: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                </div>

                {(profile?.cmndCccd || profile?.chucVu) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    {profile?.cmndCccd && (
                      <div className="space-y-1.5">
                        <span className="block text-xs font-semibold text-slate-700">Số CCCD / CMND</span>
                        <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600">
                          <CreditCard size={16} className="text-slate-400" />
                          {profile.cmndCccd}
                        </div>
                      </div>
                    )}
                    {profile?.chucVu && (
                      <div className="space-y-1.5">
                        <span className="block text-xs font-semibold text-slate-700">Chức vụ</span>
                        <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600">
                          <Briefcase size={16} className="text-slate-400" />
                          {profile.chucVu}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button className="btn-primary px-6" type="submit" disabled={saving}>
                    {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                    {saving ? "Đang lưu..." : "Lưu thay đổi"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
