import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth, homePathForRole } from "./auth/AuthContext";
import RequireRole from "./auth/RequireRole";
import { ToastProvider } from "./components/Toast";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import ProfilePage from "./pages/ProfilePage";
import KhachHangHome from "./pages/khach-hang/KhachHangHome";
import LeTanHome from "./pages/le-tan/LeTanHome";
import AdminHome from "./pages/admin/AdminHome";
import NhanVienManagement from "./pages/admin/NhanVienManagement";
import PhongManagement from "./pages/admin/PhongManagement";
import DichVuManagement from "./pages/admin/DichVuManagement";
import KhuyenMaiManagement from "./pages/admin/KhuyenMaiManagement";
import RevenueReportPage from "./pages/admin/RevenueReportPage";
import SoDoPhongPage from "./pages/le-tan/SoDoPhongPage";
import DatPhongTaiQuayPage from "./pages/le-tan/DatPhongTaiQuayPage";
import DuyetDatPhongPage from "./pages/le-tan/DuyetDatPhongPage";
import CheckInOutPage from "./pages/le-tan/CheckInOutPage";
import KhachHangCrmPage from "./pages/le-tan/KhachHangCrmPage";
import QuanLyDanhGiaPage from "./pages/le-tan/QuanLyDanhGiaPage";
import TimVaDatPhongPage from "./pages/khach-hang/TimVaDatPhongPage";
import DonCuaToiPage from "./pages/khach-hang/DonCuaToiPage";
import DanhGiaDichVuPage from "./pages/khach-hang/DanhGiaDichVuPage";

function RootRedirect() {
  const { session } = useAuth();
  if (session) return <Navigate to={homePathForRole(session.role)} replace />;
  return <KhachHangHome />;
}

function RoomSearch() {
  const { session } = useAuth();
  if (session && session.role !== "KHACHHANG") {
    return <Navigate to={homePathForRole(session.role)} replace />;
  }
  return <TimVaDatPhongPage />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/doi-mat-khau"
        element={
          <RequireRole role={["KHACHHANG", "LETAN", "ADMIN"]}>
            <ChangePasswordPage />
          </RequireRole>
        }
      />

      <Route
        path="/ho-so"
        element={
          <RequireRole role={["KHACHHANG", "LETAN", "ADMIN"]}>
            <ProfilePage />
          </RequireRole>
        }
      />

      {/* Khách hàng */}
      <Route
        path="/khach-hang"
        element={
          <RequireRole role="KHACHHANG">
            <KhachHangHome />
          </RequireRole>
        }
      />
      <Route
        path="/khach-hang/dat-phong"
        element={<RoomSearch />}
      />
      <Route
        path="/khach-hang/don-cua-toi"
        element={
          <RequireRole role="KHACHHANG">
            <DonCuaToiPage />
          </RequireRole>
        }
      />
      <Route
        path="/khach-hang/danh-gia"
        element={
          <RequireRole role="KHACHHANG">
            <DanhGiaDichVuPage />
          </RequireRole>
        }
      />

      {/* Lễ tân & Admin dùng chung nghiệp vụ Tiền sảnh */}
      <Route
        path="/le-tan"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <LeTanHome />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan/so-do-phong"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <SoDoPhongPage />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan/dat-phong-tai-quay"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <DatPhongTaiQuayPage />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan/duyet-dat-phong"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <DuyetDatPhongPage />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan/nghiep-vu"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <CheckInOutPage />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan/khach-hang"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <KhachHangCrmPage />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan/danh-gia"
        element={
          <RequireRole role={["LETAN", "ADMIN"]}>
            <QuanLyDanhGiaPage />
          </RequireRole>
        }
      />

      {/* Quản trị viên (Admin) */}
      <Route
        path="/admin"
        element={
          <RequireRole role="ADMIN">
            <AdminHome />
          </RequireRole>
        }
      />
      <Route
        path="/admin/nhan-vien"
        element={
          <RequireRole role="ADMIN">
            <NhanVienManagement />
          </RequireRole>
        }
      />
      <Route
        path="/admin/phong"
        element={
          <RequireRole role="ADMIN">
            <PhongManagement />
          </RequireRole>
        }
      />
      <Route
        path="/admin/dich-vu"
        element={
          <RequireRole role="ADMIN">
            <DichVuManagement />
          </RequireRole>
        }
      />
      <Route
        path="/admin/khuyen-mai"
        element={
          <RequireRole role="ADMIN">
            <KhuyenMaiManagement />
          </RequireRole>
        }
      />
      <Route
        path="/admin/bao-cao-doanh-thu"
        element={
          <RequireRole role="ADMIN">
            <RevenueReportPage />
          </RequireRole>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  );
}
