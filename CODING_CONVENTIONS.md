# Quy ước Lập trình Frontend FashionStore

Tài liệu này mô tả các quy ước lập trình hiện đang được áp dụng hoặc phù hợp để áp dụng trong module frontend của hệ thống FashionStore. Các quy tắc được tham chiếu trực tiếp từ cấu trúc thư mục, mã nguồn và cấu hình hiện có của dự án.

Để phân biệt mức độ bắt buộc, tài liệu sử dụng hai loại ghi chú:

- **Quy ước hiện tại:** đã xuất hiện trong mã nguồn hoặc cấu hình dự án.
- **Quy ước khuyến nghị:** nên áp dụng cho mã nguồn phát triển mới nhằm duy trì tính nhất quán.

## 1. Công nghệ và công cụ

### 1.1 Công nghệ hiện đang sử dụng

Frontend được xây dựng bằng React 18 và TypeScript 5.6, chạy trong môi trường Vite 6 và sử dụng module ES (`type: "module"`). Mã nguồn được viết chủ yếu bằng các Function Component với cú pháp JSX. React Router 7 chịu trách nhiệm điều hướng; Axios 1.8 được dùng để gửi HTTP request.

Giao diện sử dụng kết hợp Tailwind CSS 3.4, Ant Design 5.25, Material UI 6.4 và một số thư viện biểu tượng hoặc tiện ích giao diện. Tailwind được cấu hình chế độ dark bằng class, quét nội dung từ `index.html` và thư mục `src`, đồng thời có các token CSS cho `background`, `foreground`, `border`, `card`, `muted`, `accent`, `input` và `ring`.

Dữ liệu form được quản lý bằng Formik và Yup. Đa ngôn ngữ sử dụng i18next cùng `react-i18next`, với ngôn ngữ mặc định và ngôn ngữ dự phòng là tiếng Việt. Thông báo nhanh sử dụng `react-hot-toast` hoặc `react-toastify`. Xác thực token được hỗ trợ bằng `jwt-decode` và `js-cookie`.

Các thư viện hỗ trợ khác gồm `date-fns`, `lodash`, Chart.js, React Chart.js 2, React Modal và Slick Carousel. Công nghệ này chỉ được ghi nhận vì đã xuất hiện trong `package.json` hoặc được import trong mã nguồn.

### 1.2 Quy ước khuyến nghị

Không sử dụng thư viện UI hoặc HTTP mới nếu chức năng tương ứng đã có trong dự án. Khi cần thêm dependency, mã nguồn và phạm vi sử dụng của dependency đó phải được mô tả rõ trong tài liệu hoặc Pull Request.

React Context nên tiếp tục được sử dụng cho trạng thái toàn ứng dụng có phạm vi hẹp, như thông tin xác thực và giao diện theme. Đây là mô hình hiện đang xuất hiện trong `hooks/useAuth.tsx` và `hooks/useTheme.tsx`, không thay thế kiểu quản lý state hiện có bằng thư viện mới nếu chưa có yêu cầu kỹ thuật cụ thể.

## 2. Quy tắc đặt tên

### 2.1 Quy tắc hiện đang áp dụng

Tên file component sử dụng `PascalCase`, ví dụ `ProductCard.tsx`, `UserInformationPage.tsx` và `MainNavbar.tsx`. Custom hook sử dụng tiền tố `use`, ví dụ `useAuth`, `useTheme`, `useCartCount` và `useAdminPagination`.

Tên repository theo mẫu `<tên-miền>.repository.ts`, ví dụ `product.repository.ts`, `auth.repository.ts` và `order.repository.ts`. Model đặt tên theo chức năng, như `product.model.ts`, `cart.model.ts` hoặc `session-info-response.model.ts`. Nhiều thư mục model được nhóm thành `request/` và `response/`.

Tên biến và hàm JavaScript/TypeScript sử dụng `camelCase`, trong khi component, interface và type sử dụng `PascalCase`.

```tsx
interface ProductCardProps {
  product: Product;
  onOpen?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpen,
}) => {
  return (
    <button type="button" onClick={() => onOpen?.(product.id)}>
      {product.name}
    </button>
  );
};
```

Một số hằng số module sử dụng `UPPER_SNAKE_CASE`, ví dụ `PRODUCT`, `PRODUCT_USER` trong repository sản phẩm hoặc `AUTH_STORAGE_KEYS` trong hook xác thực.

### 2.2 Quy tắc khuyến nghị

- Tên boolean nên bắt đầu bằng `is`, `has`, `can`, `should` hoặc mô tả rõ trạng thái, chẳng hạn `isLoading`, `hasNextPage`.
- Prop callback nên bắt đầu bằng `on`, ví dụ `onSubmit` hoặc `onClose`.
- Handler nội bộ nên bắt đầu bằng `handle`, ví dụ `handleSubmit` hoặc `handleLogout`.
- Không sử dụng tiền tố `I` cho interface.
- Tên hàm phải mô tả hành động hoặc kết quả; tránh các tên chung chung như `process` hoặc `handleData`.
- Tên route và tham số route nên phản ánh tài nguyên, ví dụ `:productId`, `:orderId`.

## 3. Quy tắc tổ chức thư mục

### 3.1 Cấu trúc hiện tại

Mã nguồn frontend được đặt trong `src/` và được phân chia theo chức năng như sau:

```text
src/
├── components/       Component dùng chung hoặc theo từng nhóm giao diện
├── constants/        Hằng số ứng dụng
├── exceptions/       Các lớp lỗi đặc thù frontend
├── hooks/            Custom hook và React Context Provider
├── locales/          Tài nguyên ngôn ngữ
├── mocks/            Dữ liệu mô phỏng
├── models/           Model request, response và domain
├── pages/            Các màn hình theo vai trò và miền nghiệp vụ
├── repositories/     Lớp gọi API
├── routers/          Cấu hình route và layout
├── types/            Kiểu dùng chung và global declaration
└── utils/            Hàm tiện ích thuần
```

`App.tsx` định nghĩa provider cấp ứng dụng, `main.tsx` khởi tạo React root và `i18n.ts` cấu hình đa ngôn ngữ. `pages/` được tổ chức theo vai trò `admin`, `main`, `auth` và `shipper`; các màn hình cùng miền nghiệp vụ nên nằm gần nhau trong thư mục tương ứng.

Một feature thường có ba phần riêng biệt:

- Component hoặc page trong `components/` hoặc `pages/`.
- Repository trong `repositories/`.
- Type/model trong `models/`.

Ví dụ đối với sản phẩm:

```text
src/pages/main/product/
src/pages/admin/product/
src/repositories/product.repository.ts
src/models/product.model.ts
src/models/request/product-list-query-request.model.ts
src/models/response/product-list-api-response.model.ts
```

### 3.2 Quy ước khuyến nghị

- Không đặt logic gọi API trực tiếp trong component hoặc page.
- Không đặt hàm normalize/tính toán có thể tái sử dụng trong page.
- Không chia một chức năng quá nhiều file chỉ dựa trên kích thước nhỏ; nên giữ nhóm giữa cùng miền nghiệp vụ.
- Component chỉ có một mức trách nhiệm rõ ràng nên được tách ra file riêng.
- Helper thuần không phụ thuộc React nên đặt trong `utils/`.

## 4. Quy tắc TypeScript

### 4.1 Cấu hình hiện đang áp dụng

TypeScript được chạy ở strict mode. Cấu hình `tsconfig.app.json` đặt:

- `target` và `lib` là ES2020/DOM.
- `module` là ESNext.
- `moduleResolution` là `bundler`.
- `jsx` là `react-jsx`.
- `noEmit: true`.
- `noUnusedLocals: true`.
- `noUnusedParameters: true`.
- `noFallthroughCasesInSwitch: true`.
- `noUncheckedSideEffectImports: true`.

Mã nguồn cũng sử dụng `interface` cho domain model như `Product`, `ProductImage` và `Props` cho component. Một số dữ liệu có thể thay đổi qua nhiều dạng payload được khai báo bằng union hoặc `unknown`, sau đó được kiểm tra trước khi sử dụng.

Ví dụ model hiện có trong dự án:

```tsx
export interface Product {
  id: string;
  name: string;
  slug?: string;
  isActive?: boolean;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  variants?: unknown[];
}
```

### 4.2 Quy ước khuyến nghị

- Không sử dụng `any` nếu có thể mô tả dữ liệu bằng `type`, `interface` hoặc `unknown`.
- Không dùng `as any` hoặc chuỗi ép kiểu để che compiler error.
- Dùng `type` import khi symbol chỉ dùng ở mức compile-time:

```tsx
import type { Product } from "../../models/product.model";
```

- Dùng optional chaining và nullish coalescing cho dữ liệu nullable:

```tsx
const displayName = product?.name ?? "";
const imageUrl = product?.images?.[0]?.url;
```

- Dùng guard trước khi truy cập dữ liệu `unknown`:

```tsx
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
```

- Không khai báo prop hoặc state chứa dữ liệu chưa xác nhận từ API nếu chưa có model tương ứng.
- Mọi promise trong event hoặc effect nên được xử lý tường minh bằng `await` hoặc `void`.

## 5. Quy tắc React Component và Hooks

### 5.1 Quy ước hiện đang áp dụng

Ứng dụng chủ yếu sử dụng Function Component. Component có thể export named hoặc default export tùy bối cảnh. `App.tsx` sử dụng provider lồng nhau; `Router.tsx` khai báo route tập trung; các page sử dụng `useState`, `useEffect`, `useMemo` và `useSearchParams` theo nhu cầu.

Trong hooks, Context và Provider được khai báo cùng module, ví dụ `AuthContext`/`AuthProvider` và `ThemeContext`/`ThemeProvider`. Hook truy cập Context có kiểm tra provider tồn tại.

```tsx
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new AppError("useTheme must be used within ThemeProvider");
  }
  return context;
}
```

React Hooks được sử dụng theo nguyên tắc top-level và dependency array. Các effect gọi API thường có cờ `cancelled` để tránh cập nhật state sau khi page unmount.

```tsx
useEffect(() => {
  let cancelled = false;

  void fetchProduct().then((product) => {
    if (!cancelled) setProduct(product);
  });

  return () => {
    cancelled = true;
  };
}, [productId]);
```

### 5.2 Quy ước khuyến nghị

- Props được khai báo bằng `interface` hoặc `type` ngay trước component.
- Component lớn nên tách thành các phần render nhỏ hoặc custom hook thay vì tăng thêm điều kiện lồng nhau.
- Không mutate prop hoặc state trực tiếp.
- State phục vụ URL/filter/pagination nên được đồng bộ với `useSearchParams` khi có.
- Loading, empty, success và error nên được xử lý riêng trong luồng async.
- Khi handler truyền qua prop, tên callback nên theo dạng `onAction`.
- Không tạo object hoặc array mới trong dependency array nếu không cần thiết.

## 6. Quy tắc gọi API và xử lý lỗi

### 6.1 Quy tắc hiện đang áp dụng

Dự án có hai Axios instance trong `src/utils/axiosIntance.ts`:

- `axiosInstance` cho API public.
- `axiosInstanceAuth` cho API yêu cầu access token.

Cả hai đều có `baseURL` từ `VITE_API_URL`, `withCredentials: true` và timeout 20 giây. `axiosInstanceAuth` có request interceptor gắn `Authorization: Bearer <token>` và response interceptor xử lý refresh token khi nhận `401`.

Repository giữ trách nhiệm gọi endpoint. Component không nên xây dựng URL backend trực tiếp. Ví dụ mẫu:

```tsx
const res = await axiosInstance.get<ProductListApiResponse>(
  "/api/v1/products",
  { params },
);

return res.data;
```

Trong repository sản phẩm, các method được nhóm trong `productApi`, `productAdminService` và `productPublicService`. Dự án có biến môi trường `VITE_DISABLE_REAL_API=true` để cấu hình offline adapter trong quá trình kiểm thử hoặc phát triển không kết nối backend.

Xử lý lỗi dùng `AppError` cho lỗi nghiệp vụ; thông báo người dùng có thể dùng `react-hot-toast` hoặc hiển thị chuỗi đã chuẩn hóa trong component. Axios interceptor cũng hiển thị toast cho một số lỗi HTTP, đồng thời bỏ qua toast ở một số endpoint xác thực hoặc thanh toán được định nghĩa trong mã nguồn.

### 6.2 Quy tắc khuyến nghị

- Không gọi Axios trực tiếp trong page/component nếu API tương ứng đã thuộc một repository.
- Model request và response nên được khai báo trong `src/models/request/` hoặc `src/models/response/`.
- Không hard-code thông tin xác thực, token hoặc secret trong repository.
- Luồng async phải có `try/catch/finally` hoặc cơ chế tương đương để quản lý loading và error.
- Không hiển thị toast trùng lặp tại nhiều lớp cho cùng một lỗi.
- Không ghi token, mật khẩu, refresh token hoặc OTP vào log.
- Dữ liệu môi trường chỉ truy cập bằng `import.meta.env`; tên biến public bắt đầu bằng `VITE_`.

## 7. Quy tắc định dạng mã nguồn

### 7.1 Quy ước hiện đang áp dụng

Mã nguồn chủ yếu sử dụng indent hai khoảng trắng, dấu ngoặc kép cho chuỗi trong nhiều file TS/TSX và trailing comma trong khai báo nhiều dòng. Một số file cũ vẫn có sự khác biệt nhỏ về semicolon và wrap line, nên quy ước định dạng nên được xem xét theo từng file nếu việc format lại toàn bộ có thể tạo diff lớn.

Thứ tự import thường tuân theo package bên ngoài trước, sau đó là model, repository, component và CSS:

```tsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import type { Product } from "../../models/product.model";
import { productPublicService } from "../../repositories/product.repository";

import "./ProductList.css";
```

Tên prop dài được xuống dòng, JSX được format theo cấu trúc dễ quan sát. Tailwind được dùng trực tại `className`, kết hợp CSS trong `App.css` hoặc `index.css` khi cần selector phức tạp.

### 7.2 Quy ước khuyến nghị

- Giữ style của file đang chỉnh sửa để tránh thay đổi định dạng ngoài phạm vi.
- Comment chỉ dùng cho logic không tự giải thích hoặc quy tắc nghiệp vụ đặc thù.
- Không để lại code chết hoặc import không sử dụng.
- Hằng số và helper ngắn nên đặt gần nơi sử dụng.
- Tách component con khi JSX hoặc logic render trở nên khó theo dõi.

Comment JSDoc có thể được dùng cho repository hoặc function phức tạp, nhưng không cần ghi lại tên hàm hoặc hành động đã thể hiện rõ trong mã.

## 8. Công cụ kiểm tra và xác minh code

### 8.1 Công cụ hiện đang cấu hình

ESLint được cấu hình trong `eslint.config.js` cho file `ts` và `tsx`:

- áp dụng JavaScript recommended rules;
- áp dụng `typescript-eslint` recommended rules;
- áp dụng rules của React Hooks;
- cấu hình cảnh báo `react-refresh/only-export-components`;
- giới hạn kiểm tra trên các file TypeScript/TSX;
- bỏ qua thư mục `dist`.

Phần kiểm tra chạy theo các script trong `package.json`:

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

`npm run build` thực hiện `tsc -b` trước khi chạy Vite build. Đây là bước xác minh TypeScript strict, cấu trúc import, unused symbol và khả năng build production.

Package chưa cấu hình script test hoặc test runner. Vì vậy, tài liệu không xem automated unit test là công cụ hiện có của dự án nếu thiếu test framework và script chạy test trong cấu hình.

### 8.2 Quy ước xác minh khuyến nghị

Trước khi hoàn thành một thay đổi frontend, cần chạy ít nhất:

```bash
npm run lint
npm run build
```

Với thay đổi giao diện hoặc luồng nghiệp vụ, cần chạy ứng dụng bằng `npm run dev` và kiểm tra đường dẫn liên quan trên trình duyệt ở cả màn hình desktop và mobile. Trường hợp thay đổi API, cần kiểm tra trạng thái loading, dữ liệu thành công, dữ liệu rỗng và lỗi kết nối.

Đối với thay đổi về xác thực, cần kiểm tra lại luồng đăng nhập, refresh token, logout và route guard. Đối với form, cần kiểm tra dữ liệu hợp lệ, dữ liệu không hợp lệ và trường hợp submit nhiều lần.
