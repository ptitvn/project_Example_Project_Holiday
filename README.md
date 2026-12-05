# Royal Hotel PMS — Full-Stack & DevOps Production Suite

[![CI/CD & DevSecOps](https://github.com/ptitvn/project_Example_Project_Holiday/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/ptitvn/project_Example_Project_Holiday/actions/workflows/ci-cd.yml)

Hệ thống **Quản lý Khách sạn (Property Management System)** kết hợp kiến trúc **DevOps / DevSecOps hoàn chỉnh**: Container hoá đa tầng (Multi-stage Docker), Reverse Proxy Nginx, CI/CD tự động qua GitHub Actions, quét lỗ hổng bảo mật Trivy, lưu trữ Container Image trên GitHub Container Registry (GHCR), giám sát thời gian thực với **Prometheus + Grafana**, sao lưu MySQL tự động và sẵn sàng triển khai lên **VPS** hoặc **Kubernetes**.

---

## Kiến trúc hệ thống DevOps

```mermaid
flowchart LR
    Dev[Developer Push Code] --> GHA[GitHub Actions CI/CD]
    GHA --> Test[Backend JUnit + MySQL & Frontend Lint/Build]
    Test --> Trivy[Trivy Security Scan]
    Trivy --> GHCR[GitHub Container Registry]
    GHCR --> Env[Docker Desktop Local / Production VPS / K8s]

    subgraph Runtime Stack
        Nginx[Nginx Reverse Proxy :80] --> FE[React + TypeScript SPA]
        Nginx -->|/api/*| BE[Spring Boot 4 API :8080]
        BE --> DB[(MySQL 8.4)]
        Prom[Prometheus :9090] -->|Scrape /api/metrics| BE
        Graf[Grafana :3000] --> Prom
    end
```

---

## Tính năng chính

### 1. Nghiệp vụ Quản lý Khách sạn (PMS)
- **Khách hàng:** Tìm phòng trống theo ngày/giờ/hạng phòng/sức chứa/giá, đặt phòng trực tuyến, xem mã khuyến mãi, xem & in hoá đơn điện tử (Folio), đánh giá sau lưu trú.
- **Lễ tân (Front Desk):** Sơ đồ phòng tương tác 1 chạm theo tầng, đặt phòng tại quầy có Check-in ngay, duyệt đơn online, gọi dịch vụ phòng (Mini-bar/Spa/Giặt ủi), đổi phòng (Room Move), gia hạn lưu trú, áp mã khuyến mãi khi Check-out, sổ bàn giao ca trực, danh bạ Khách hàng CRM phân hạng tự động.
- **Quản trị viên (Admin):** Dashboard chỉ số kinh doanh & nhật ký hoạt động thời gian thực, quản lý phòng/hạng phòng/dịch vụ/nhân sự, quản lý mã khuyến mãi, quản lý & phản hồi đánh giá khách hàng, báo cáo doanh thu và xuất Excel (`.csv`).

### 2. Kiến trúc DevOps & DevSecOps
- **Multi-stage Dockerfiles:** Tối ưu dung lượng image, chạy bằng tài khoản `non-root` (`appuser`) và tích hợp sẵn `HEALTHCHECK`.
- **Nginx Reverse Proxy:** Gộp Frontend + Backend chung 1 cổng (`:80`), nén Gzip, cache tài nguyên tĩnh và cấu hình Security Headers.
- **CI/CD & DevSecOps (`.github/workflows/ci-cd.yml`):**
  - Tự động chạy toàn bộ JUnit + Integration tests trên MySQL 8.4 container.
  - Chạy `oxlint`, `tsc -b`, `vite build` cho Frontend.
  - Quét lỗ hổng CVE trên Docker image bằng **Trivy**.
  - Tự động đẩy Docker image lên **GHCR** (`ghcr.io/ptitvn/qlks-backend`, `ghcr.io/ptitvn/qlks-frontend`).
  - Tự động deploy SSH lên VPS ngay khi cấu hình Secrets.
- **Observability (Prometheus + Grafana):**
  - Endpoint `/api/health` kiểm tra sống còn ứng dụng & kết nối MySQL.
  - Endpoint `/api/metrics` xuất chỉ số JVM (Heap, Threads, Uptime) và nghiệp vụ khách sạn (số phòng đang ở/trống/đang dọn, đơn chờ duyệt, tổng hoá đơn).
  - Grafana tự động cấu hình Datasource và Dashboard **Royal Hotel PMS** ngay khi khởi chạy.
- **Backup & Infrastructure Scripts:** Script backup MySQL nén `.sql.gz` xoay vòng 7 ngày (`scripts/backup-mysql.sh`), script cài đặt VPS Ubuntu 1 lệnh (`scripts/setup-vps.sh`) và Kubernetes manifests (`k8s/royal-hotel-k8s.yaml`).

---

## Chạy toàn bộ DevOps Stack ngay trên máy (không cần VPS)

Yêu cầu: Đã cài và mở **Docker Desktop**.

```powershell
# 1. Tạo file biến môi trường từ mẫu
Copy-Item .env.example .env

# 2. Khởi chạy toàn bộ 5 container (MySQL, Backend, Frontend/Nginx, Prometheus, Grafana)
docker compose up -d --build

# 3. Kiểm tra trạng thái sức khoẻ các container
docker compose ps
```

### Các đường dẫn truy cập sau khi khởi chạy
| Dịch vụ | Địa chỉ | Tài khoản mặc định |
| :--- | :--- | :--- |
| **Ứng dụng Web (Nginx)** | http://localhost | Admin: `admin@qlks.com` / `Admin@123`<br>Lễ tân: `letan@qlks.com` / `LeTan@123` |
| **Healthcheck API** | http://localhost/api/health | Công khai |
| **Prometheus Metrics** | http://localhost/api/metrics | Công khai |
| **Prometheus UI** | http://localhost:9090 | Không cần đăng nhập |
| **Grafana Dashboard** | http://localhost:3000 | `admin` / `admin` |

> Dừng toàn bộ hệ thống: `docker compose down` (dữ liệu MySQL & Grafana vẫn được giữ nguyên trong Docker Volumes).

---

## Hướng dẫn kích hoạt Auto-Deploy khi mua VPS

1. Trên VPS Ubuntu mới, chạy 1 lệnh cài đặt môi trường & khởi chạy hệ thống:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/ptitvn/project_Example_Project_Holiday/master/scripts/setup-vps.sh | sudo bash
   ```
2. Vào GitHub Repository → **Settings → Secrets and variables → Actions** → thêm 3 Secrets:
   - `VPS_HOST`: Địa chỉ IP của VPS
   - `VPS_USER`: Tên user SSH (vd `root` hoặc `ubuntu`)
   - `VPS_SSH_KEY`: Private SSH Key kết nối tới VPS
3. Từ lúc này, mỗi lần `git push` lên nhánh `master`, GitHub Actions sẽ tự động test, quét bảo mật Trivy, build image lên GHCR và SSH vào VPS cập nhật phiên bản mới không gián đoạn.

---

## Triển khai thử trên Kubernetes (Docker Desktop K8s / Minikube)

```bash
kubectl apply -f k8s/royal-hotel-k8s.yaml
kubectl get pods -n royal-hotel
```
Truy cập ứng dụng tại: http://localhost:30080
