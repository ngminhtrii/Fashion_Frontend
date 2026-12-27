# Fashion_Frontend — FashionStore

Giao diện website thương mại điện tử thời trang nam: **React 18**, **TypeScript**, **Vite 6**.

---

## 🔧 Cài đặt và triển khai

### Yêu cầu hệ thống

| Thành phần | Phiên bản gợi ý |
| --- | --- |
| **Node.js** | >= 20.x |
| **Git** | Bất kỳ bản hiện đại |
| **npm** | Đi kèm Node.js |
| **Fashion_Backend** | API đang chạy (mặc định `http://localhost:5005`) |

---

### Bước 1: Clone repository

```bash
git clone https://github.com/ngminhtrii/Fashion_Frontend
cd Fashion_Frontend
```

*(Thay* `<URL_REPOSITORY_FRONTEND>` *bằng link Git của bạn.)*

---

### Bước 2: Cài đặt dependencies

```bash
npm install
```

Hoặc:

```bash
npm ci
```

---

### Bước 3: Thiết lập biến môi trường

Tạo file `.env` trong thư mục gốc (tham khảo [`.env.example`](.env.example)):

```env
VITE_API_URL=http://localhost:5005
```

Đảm bảo backend đã cấu hình `CLIENT_URL=http://localhost:5173` để CORS và cookie hoạt động.

---

### Bước 4: Chạy ứng dụng

**Development:**

```bash
npm run dev
```

Trình duyệt: **http://localhost:5173**

**Production (build tĩnh):**

```bash
npm run build
npm run preview
```

Build output: thư mục `dist/` (triển khai lên Nginx, Netlify, Vercel, …).

---

## 📜 Scripts

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Dev server Vite |
| `npm run build` | Kiểm tra TypeScript + build production |
| `npm run lint` | ESLint toàn project |
| `npm test` | Vitest (unit) |
| `npm run preview` | Xem bản build local |

---

## 👤 Vai trò & luồng demo

| Vai trò | Đường dẫn | Nội dung |
| --- | --- | --- |
| **Customer** | `/`, `/products`, `/cart`, … | Mua sắm, giỏ hàng, COD/VNPay, theo dõi đơn |
| **Admin** | `/admin/`* | Sản phẩm, đơn hàng, mã giảm giá, banner… |
| **Shipper** | `/shipper/`* | Đơn được phân công, cập nhật giao hàng |

Tài khoản đăng nhập: dữ liệu trong `database/dump.sql` của backend, hoặc admin bootstrap qua `ADMIN_EMAIL` / `ADMIN_PASSWORD` trên backend.

---

## 🧪 CI

GitHub Actions (`.github/workflows/ci.yml`): `npm ci` → `lint` → `test` → `build`.

---

## 📚 Tài liệu đồ án

| File | Nội dung |
| --- | --- |
| [SCOPE_PROJECT.md](SCOPE_PROJECT.md) | Phạm vi đề tài |
| [SRS_SDD.MD](SRS_SDD.MD) | Đặc tả yêu cầu & thiết kế |
| [LIST_TASK.md](LIST_TASK.md) | Lịch công việc & công nghệ |
| [PROGRESS_LOG.MD](PROGRESS_LOG.MD) | Nhật ký tiến độ |
| [CODING_CONVENTIONS.md](CODING_CONVENTIONS.md) | Quy ước mã nguồn |

---

## 🔗 Liên quan

- Backend: repository **Fashion_Backend** — xem README backend để cài PostgreSQL, `.env` và `npm run dev`.