# Fashion_Frontend — FashionStore

Giao diện website thương mại điện tử thời trang nam: React 18, TypeScript, Vite 6.

## Yêu cầu

- Node.js **20+**
- Backend FashionStore đang chạy (mặc định `http://localhost:5005`)

## Cài đặt nhanh

```bash
npm ci
cp .env.example
# VITE_API_URL trỏ tới backend (vd. http://localhost:5005)
npm run dev
```

Ứng dụng dev thường mở tại **http://localhost:5173**.

## Biến môi trường

| Biến | Mô tả |
|------|--------|
| `VITE_API_URL` | URL gốc của API (không có `/api/v1` ở cuối) |

Xem [`.env.example`](.env.example).

## Scripts

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Dev server Vite |
| `npm run build` | `tsc` + build production → `dist/` |
| `npm run lint` | ESLint toàn project |
| `npm run preview` | Phục vụ thư mục `dist/` local |

## Vai trò & luồng demo

- **Customer:** `/`, giỏ hàng, đặt hàng COD/VNPay, theo dõi đơn.
- **Admin:** `/admin/*` — quản lý sản phẩm, đơn, mã giảm giá…
- **Shipper:** `/shipper/*` — đơn được phân công.

Tài khoản mẫu do backend bootstrap (`ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `.env` backend).

## CI

GitHub Actions (`.github/workflows/ci.yml`): `npm ci` → `lint` → `build`.

## Quy ước mã

Xem [CODING_CONVENTIONS.md](CODING_CONVENTIONS.md).