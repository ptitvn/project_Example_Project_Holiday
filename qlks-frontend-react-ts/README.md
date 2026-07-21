# QLKS Frontend (React + TypeScript + Vite)

Bản `.tsx` — dùng `npm create vite@latest -- --template react-ts`, có type-check
đầy đủ. Giữ nguyên theme màu và luồng nghiệp vụ như bản JS trước đó.

## Cấu trúc

```
qlks-frontend-react-ts/
├── index.html
├── vite.config.ts
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── package.json
└── src/
    ├── main.tsx               # entry point, bọc BrowserRouter
    ├── App.tsx                 # định nghĩa route + redirect theo Role
    ├── index.css               # design tokens & style toàn cục
    ├── types/
    │   └── auth.ts              # Role, Session, ApiResponse<T>, Login/Register DTO
    ├── api/
    │   ├── client.ts            # axios instance, tự đính JWT, ApiClientError
    │   └── authApi.ts           # login(), register() — có kiểu trả về rõ ràng
    ├── auth/
    │   ├── AuthContext.tsx       # quản lý session qua Context (có type)
    │   └── RequireRole.tsx       # route guard theo Role
    ├── components/
    │   └── AppNavbar.tsx         # navbar dùng chung sau khi đăng nhập
    └── pages/
        ├── LoginPage.tsx
        ├── RegisterPage.tsx
        ├── khach-hang/KhachHangHome.tsx   # placeholder
        ├── le-tan/LeTanHome.tsx           # placeholder
        └── admin/AdminHome.tsx            # placeholder
```

## Cài đặt & chạy

```bash
cd qlks-frontend-react-ts
npm install
npm run dev
```

Mặc định chạy ở `http://localhost:5173`. Yêu cầu **Backend đang chạy ở
`http://localhost:8080`** — sửa `API_BASE_URL` trong `src/api/client.ts` nếu
đổi port/host.

Build production (chạy `tsc -b` type-check trước, sau đó `vite build`):
```bash
npm run build
```
→ Đã build thử ở môi trường mình, **0 lỗi type, 0 lỗi build**.

## Vài điểm khác biệt so với bản .jsx (đáng chú ý khi bạn mới học TS)

- `verbatimModuleSyntax: true` trong `tsconfig` → khi import **chỉ để lấy kiểu
  dữ liệu** (type/interface), bắt buộc dùng `import type { ... }`, ví dụ:
  ```ts
  import type { Role, Session } from "../types/auth";
  ```
  Import bình thường (`import api from "./client"`) vẫn dùng như cũ vì đó là giá trị thực (runtime), không phải type.

- Axios interceptor thực tế trả về `response.data` (đã unwrap), nhưng type gốc
  của axios là trả `AxiosResponse`. Mình dùng `as unknown as ApiResponse<T>`
  trong `authApi.ts` để "nói" cho TypeScript biết dữ liệu thật nhận được lúc
  runtime là gì — đây là kỹ thuật ép kiểu có chủ đích, không phải lỗi.

- File sự kiện DOM (`onChange`, `onSubmit`) cần khai báo kiểu tham số, ví dụ:
  ```ts
  function handleSubmit(e: FormEvent<HTMLFormElement>) { ... }
  ```
  Nếu thiếu, `tsc` sẽ báo lỗi `implicit any`.

- `tsconfig.app.json` bật `noUnusedLocals`/`noUnusedParameters` — biến/tham số
  khai báo mà không dùng sẽ bị báo lỗi khi build (khác với JS, cho phép biến
  thừa mà không báo).

## Luồng đã hoạt động

1. `/register` → gọi `POST /api/auth/register` (QL01).
2. `/login` → gọi `POST /api/auth/login` (QL02) → lưu JWT vào `localStorage`
   qua `AuthContext`, tự điều hướng theo Role.
3. Route được bảo vệ bằng `RequireRole` — sai Role hoặc chưa đăng nhập sẽ bị
   đá về `/login`.
4. Nút "Đăng xuất" trong `AppNavbar` xoá session và quay lại `/login`.

## Việc còn lại (theo Task Breakdown)

- Ngày 2: Form đổi mật khẩu; giao diện Admin tạo/sửa/khoá tài khoản Nhân viên.
- Ngày 3 trở đi: thay dần các trang placeholder bằng chức năng thật.
