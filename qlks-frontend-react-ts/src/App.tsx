import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth, homePathForRole } from "./auth/AuthContext";
import RequireRole from "./auth/RequireRole";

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
import SoDoPhongPage from "./pages/le-tan/SoDoPhongPage";
import TimVaDatPhongPage from "./pages/khach-hang/TimVaDatPhongPage";
import DonCuaToiPage from "./pages/khach-hang/DonCuaToiPage";
import DanhGiaDichVuPage from "./pages/khach-hang/DanhGiaDichVuPage";
import DatPhongTaiQuayPage from "./pages/le-tan/DatPhongTaiQuayPage";
import DuyetDatPhongPage from "./pages/le-tan/DuyetDatPhongPage";
import CheckInOutPage from "./pages/le-tan/CheckInOutPage";
import RevenueReportPage from "./pages/admin/RevenueReportPage";

/** Neu da dang nhap san, tu dong day ve dung trang chu theo Role. */
function RootRedirect() {
  const { session } = useAuth();
  if (session) return <Navigate to={homePathForRole(session.role)} replace />;
  return <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Doi mat khau - dung chung ca 3 vai tro */}
      <Route
        path="/doi-mat-khau"
        element={
          <RequireRole role={["KHACHHANG", "LETAN", "ADMIN"]}>
            <ChangePasswordPage />
          </RequireRole>
        }
      />

      {/* Ho so ca nhan - dung chung ca 3 vai tro */}
      <Route
        path="/ho-so"
        element={
          <RequireRole role={["KHACHHANG", "LETAN", "ADMIN"]}>
            <ProfilePage />
          </RequireRole>
        }
      />

      <Route
        path="/khach-hang"
        element={
          <RequireRole role="KHACHHANG">
            <KhachHangHome />
          </RequireRole>
        }
      />
      <Route
        path="/le-tan"
        element={
          <RequireRole role="LETAN">
            <LeTanHome />
          </RequireRole>
        }
      />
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
        path="/admin/bao-cao-doanh-thu"
        element={
          <RequireRole role="ADMIN">
            <RevenueReportPage />
          </RequireRole>
        }
      />
      <Route
        path="/khach-hang/dat-phong"
        element={
          <RequireRole role="KHACHHANG">
            <TimVaDatPhongPage />
          </RequireRole>
        }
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

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
