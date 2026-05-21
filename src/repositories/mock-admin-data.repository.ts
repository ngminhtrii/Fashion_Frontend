// ─── Shared type aliases ─────────────────────────────────────────────────────
export type CategoryType = "clothing" | "footwear" | "headwear" | "bag" | "belt";

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  clothing: "Quần áo",
  footwear: "Giày dép",
  headwear: "Nón / Mũ",
  bag: "Túi xách",
  belt: "Thắt lưng",
};

// Unit hiển thị số lượng theo loại sản phẩm
export const UNIT_BY_CATEGORY_TYPE: Record<CategoryType, string> = {
  footwear: "đôi",
  clothing: "cái",
  headwear: "cái",
  bag: "cái",
  belt: "cái",
};

export function categoryTypeLabel(type: string | null | undefined): string {
  if (!type?.trim()) return "";
  const key = type.trim().toLowerCase();
  if (key in CATEGORY_TYPE_LABELS) {
    return CATEGORY_TYPE_LABELS[key as CategoryType];
  }
  return type.trim();
}

export function unitForCategoryType(type: string | null | undefined): string {
  if (!type?.trim()) return "cái";
  const key = type.trim().toLowerCase();
  if (key in UNIT_BY_CATEGORY_TYPE) {
    return UNIT_BY_CATEGORY_TYPE[key as CategoryType];
  }
  return "cái";
}

// ─── Timestamps ───────────────────────────────────────────────────────────────
const nowIso = new Date().toISOString();
const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString();
const sixMonthsLater = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();
const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();

// ─── Helpers ──────────────────────────────────────────────────────────────────
const createId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

// ─── Brands ──────────────────────────────────────────────────────────────────
// Một thương hiệu chung cho tất cả danh mục thời trang nam
const BRAND_1 = {
  _id: "brand-1",
  name: "Aristino",
  slug: "aristino",
  description: "Thương hiệu thời trang nam cao cấp Việt Nam – lịch lãm, hiện đại, trẻ trung.",
  logo: {
    url: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=200",
    public_id: "brand-logo-aristino",
  },
  isActive: true,
  deletedAt: null as string | null,
  deletedBy: null as string | null,
  createdAt: sixMonthsAgo,
  updatedAt: nowIso,
};

// ─── Categories ──────────────────────────────────────────────────────────────
// Mỗi danh mục có field `type` để xác định loại size phù hợp
const CATEGORIES = [
  {
    _id: "category-1",
    name: "Áo Thun",
    slug: "ao-thun",
    type: "clothing" as CategoryType,
    description: "Áo thun nam các loại: basic, polo, graphic – chất liệu cotton thoáng mát.",
    isActive: true,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    _id: "category-2",
    name: "Quần Jean",
    slug: "quan-jean",
    type: "clothing" as CategoryType,
    description: "Quần jean nam form slim, regular, skinny – các màu cơ bản và wash đặc biệt.",
    isActive: true,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    _id: "category-3",
    name: "Giày Sneaker",
    slug: "giay-sneaker",
    type: "footwear" as CategoryType,
    description: "Giày sneaker nam phong cách thể thao và đường phố.",
    isActive: true,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    _id: "category-4",
    name: "Nón Lưỡi Trai",
    slug: "non-luoi-trai",
    type: "headwear" as CategoryType,
    description: "Nón lưỡi trai nam phong cách streetwear và thể thao.",
    isActive: true,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    _id: "category-5",
    name: "Túi Đeo Chéo",
    slug: "tui-deo-cheo",
    type: "bag" as CategoryType,
    description: "Túi đeo chéo nam chất liệu da và canvas, thiết kế nhỏ gọn tiện dụng.",
    isActive: true,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    _id: "category-6",
    name: "Thắt Lưng Da",
    slug: "that-lung-da",
    type: "belt" as CategoryType,
    description: "Thắt lưng da nam cao cấp, khóa kim loại, phù hợp đi làm và dạo phố.",
    isActive: true,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
];

// ─── Colors ───────────────────────────────────────────────────────────────────
const COLORS = [
  {
    id: "color-1",
    name: "Đen",
    code: "#1C1C1C",
    colors: ["#1C1C1C"],
    type: "solid" as "solid" | "half",
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    id: "color-2",
    name: "Trắng",
    code: "#F5F5F5",
    colors: ["#F5F5F5"],
    type: "solid" as "solid" | "half",
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  {
    id: "color-3",
    name: "Xanh Navy",
    code: "#1B2A4A",
    colors: ["#1B2A4A"],
    type: "solid" as "solid" | "half",
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
];

// ─── Sizes ────────────────────────────────────────────────────────────────────
// Mỗi size có field `type` khớp với CategoryType → dùng để lọc khi chọn size cho variant
const SIZES = [
  // Clothing sizes (EU size quần áo nam)
  { _id: "size-c-1", value: 36, description: "S – Ngực 88-92cm, Eo 70-74cm",   type: "clothing" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-c-2", value: 38, description: "M – Ngực 92-96cm, Eo 74-78cm",   type: "clothing" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-c-3", value: 40, description: "L – Ngực 96-100cm, Eo 78-82cm",  type: "clothing" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-c-4", value: 42, description: "XL – Ngực 100-104cm, Eo 82-86cm", type: "clothing" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-c-5", value: 44, description: "XXL – Ngực 104-108cm, Eo 86-90cm", type: "clothing" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },

  // Footwear sizes (EU giày nam)
  { _id: "size-f-1", value: 39, description: "EU 39 – Dài bàn chân ~25cm",  type: "footwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-f-2", value: 40, description: "EU 40 – Dài bàn chân ~25.5cm", type: "footwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-f-3", value: 41, description: "EU 41 – Dài bàn chân ~26cm",  type: "footwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-f-4", value: 42, description: "EU 42 – Dài bàn chân ~26.5cm", type: "footwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-f-5", value: 43, description: "EU 43 – Dài bàn chân ~27cm",  type: "footwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-f-6", value: 44, description: "EU 44 – Dài bàn chân ~28cm",  type: "footwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },

  // Headwear sizes (chu vi đầu cm)
  { _id: "size-h-1", value: 57, description: "S/M – Chu vi đầu 55-57cm", type: "headwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-h-2", value: 59, description: "L/XL – Chu vi đầu 57-59cm", type: "headwear" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },

  // Belt sizes (chiều dài cm)
  { _id: "size-b-1", value: 90,  description: "90cm – Eo 70-75cm",  type: "belt" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-b-2", value: 95,  description: "95cm – Eo 75-80cm",  type: "belt" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-b-3", value: 100, description: "100cm – Eo 80-85cm", type: "belt" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
  { _id: "size-b-4", value: 105, description: "105cm – Eo 85-90cm", type: "belt" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },

  // Bag – "không phân size"
  { _id: "size-g-1", value: 0, description: "Không phân size (One Size)", type: "bag" as CategoryType, deletedAt: null as string | null, deletedBy: null as string | null, createdAt: sixMonthsAgo, updatedAt: nowIso },
];

// ─── Variants ─────────────────────────────────────────────────────────────────
// gender bị loại bỏ – shop thời trang nam, tất cả sản phẩm mặc định là nam
const VARIANTS = [
  // Áo thun đen – Aristino (clothing)
  {
    id: "variant-1",
    productId: "product-1",
    product: { id: "product-1", name: "Áo Thun Nam Cổ Tròn Basic Aristino" },
    colorId: "color-1",
    color: { id: "color-1", name: "Đen", code: "#1C1C1C", type: "solid" as "solid" | "half", colors: ["#1C1C1C"] },
    price: 299000,
    costPrice: 150000,
    percentDiscount: 10,
    priceFinal: 269100,
    profit: 119100,
    sizes: [
      { id: "vs-1", variantId: "variant-1", sizeId: "size-c-2", quantity: 20, isSizeAvailable: true, size: { id: "size-c-2", value: 38, description: "M – Ngực 92-96cm, Eo 74-78cm", type: "clothing" as CategoryType } },
      { id: "vs-2", variantId: "variant-1", sizeId: "size-c-3", quantity: 15, isSizeAvailable: true, size: { id: "size-c-3", value: 40, description: "L – Ngực 96-100cm, Eo 78-82cm", type: "clothing" as CategoryType } },
      { id: "vs-3", variantId: "variant-1", sizeId: "size-c-4", quantity: 8, isSizeAvailable: true, size: { id: "size-c-4", value: 42, description: "XL – Ngực 100-104cm, Eo 82-86cm", type: "clothing" as CategoryType } },
    ],
    images: [
      { id: "img-v1", variantId: "variant-1", url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400", publicId: "variant-img-1", isMain: true, displayOrder: 0 },
    ],
    isActive: true,
    deletedAt: null as string | null,
    deletedById: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
  // Giày sneaker đen (footwear)
  {
    id: "variant-2",
    productId: "product-2",
    product: { id: "product-2", name: "Giày Sneaker Nam Aristino Runner" },
    colorId: "color-1",
    color: { id: "color-1", name: "Đen", code: "#1C1C1C", type: "solid" as "solid" | "half", colors: ["#1C1C1C"] },
    price: 899000,
    costPrice: 450000,
    percentDiscount: 0,
    priceFinal: 899000,
    profit: 449000,
    sizes: [
      { id: "vs-4", variantId: "variant-2", sizeId: "size-f-2", quantity: 10, isSizeAvailable: true, size: { id: "size-f-2", value: 40, description: "EU 40 – Dài bàn chân ~25.5cm", type: "footwear" as CategoryType } },
      { id: "vs-5", variantId: "variant-2", sizeId: "size-f-3", quantity: 12, isSizeAvailable: true, size: { id: "size-f-3", value: 41, description: "EU 41 – Dài bàn chân ~26cm", type: "footwear" as CategoryType } },
      { id: "vs-6", variantId: "variant-2", sizeId: "size-f-4", quantity: 8, isSizeAvailable: true, size: { id: "size-f-4", value: 42, description: "EU 42 – Dài bàn chân ~26.5cm", type: "footwear" as CategoryType } },
    ],
    images: [
      { id: "img-v2", variantId: "variant-2", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", publicId: "variant-img-2", isMain: true, displayOrder: 0 },
    ],
    isActive: true,
    deletedAt: null as string | null,
    deletedById: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
  },
];

// ─── Products ─────────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    _id: "product-1",
    name: "Áo Thun Nam Cổ Tròn Basic Aristino",
    slug: "ao-thun-nam-co-tron-basic-aristino",
    description: "Áo thun nam cổ tròn basic chất cotton 100% cao cấp, co giãn 4 chiều, thoáng mát và thấm hút tốt.",
    category: { _id: "category-1", name: "Áo Thun", type: "clothing" as CategoryType },
    brand: { _id: "brand-1", name: "Aristino", logo: { url: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=200" } },
    images: [{ _id: "img-p1", url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", public_id: "product-img-1", isMain: true, displayOrder: 0 }],
    variants: [] as typeof VARIANTS,
    price: 299000,
    totalQuantity: 43,
    stockStatus: "in_stock" as "in_stock" | "low_stock" | "out_of_stock",
    isActive: true,
    rating: 4.5,
    numReviews: 12,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
    variantSummary: { total: 1, active: 1, colors: ["color-1"], colorCount: 1, sizeCount: 3, priceRange: { min: 269100, max: 269100, isSinglePrice: true }, discount: { hasDiscount: true, maxPercent: 10 } },
  },
  {
    _id: "product-2",
    name: "Giày Sneaker Nam Aristino Runner",
    slug: "giay-sneaker-nam-aristino-runner",
    description: "Giày sneaker nam đế cao su chống trơn, upper breathable mesh, phù hợp thể thao và đường phố.",
    category: { _id: "category-3", name: "Giày Sneaker", type: "footwear" as CategoryType },
    brand: { _id: "brand-1", name: "Aristino", logo: { url: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=200" } },
    images: [{ _id: "img-p2", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", public_id: "product-img-2", isMain: true, displayOrder: 0 }],
    variants: [] as typeof VARIANTS,
    price: 899000,
    totalQuantity: 30,
    stockStatus: "in_stock" as "in_stock" | "low_stock" | "out_of_stock",
    isActive: true,
    rating: 4.7,
    numReviews: 8,
    deletedAt: null as string | null,
    deletedBy: null as string | null,
    createdAt: sixMonthsAgo,
    updatedAt: nowIso,
    variantSummary: { total: 1, active: 1, colors: ["color-1"], colorCount: 1, sizeCount: 3, priceRange: { min: 899000, max: 899000, isSinglePrice: true }, discount: { hasDiscount: false, maxPercent: 0 } },
  },
];

// Nhúng variants vào sản phẩm để ProductDetail hiển thị
PRODUCTS[0].variants = [VARIANTS[0]];
PRODUCTS[1].variants = [VARIANTS[1]];

// ─── Users ────────────────────────────────────────────────────────────────────
const USER_ADMIN = {
  _id: "mock-admin-id",
  name: "Quản Trị Viên",
  email: "admin@fashionstore.vn",
  phone: "0909000001",
  avatar: { url: "" },
  role: "admin",
  isActive: true,
  isVerified: true,
  blockedAt: null as string | null,
};

const USER_CUSTOMER = {
  _id: "customer-1",
  name: "Nguyễn Văn Hùng",
  email: "hung.nguyen@gmail.com",
  phone: "0912345678",
  avatar: { url: "" },
  role: "user",
  isActive: true,
  isVerified: true,
  blockedAt: null as string | null,
};

// ─── Coupons ──────────────────────────────────────────────────────────────────
const COUPONS = [
  {
    _id: "coupon-1",
    code: "FASHION10",
    description: "Giảm 10% tối đa 50.000đ cho đơn từ 200.000đ",
    type: "percent",
    value: 10,
    maxDiscount: 50000,
    minOrderValue: 200000,
    startDate: sixMonthsAgo,
    endDate: sixMonthsLater,
    maxUses: 200,
    currentUses: 34,
    status: "active",
    isPublic: true,
  },
];

// ─── Orders ───────────────────────────────────────────────────────────────────
const ORDERS = [
  {
    _id: "order-1",
    code: "DH240501",
    status: "confirmed",
    user: { _id: "customer-1", name: "Nguyễn Văn Hùng", email: "hung.nguyen@gmail.com" },
    shippingAddress: { name: "Nguyễn Văn Hùng", phone: "0912345678", province: "Hồ Chí Minh", district: "Quận 3", ward: "Phường 12", detail: "45 Võ Văn Tần" },
    note: "",
    subTotal: 299000,
    payment: { method: "COD", paymentStatus: "pending" },
    shippingFee: 30000,
    discount: 29900,
    totalAfterDiscountAndShipping: 299100,
    hasCancelRequest: false,
    cancelReason: "",
    statusHistory: [
      { status: "pending",   updatedAt: threeDaysAgo },
      { status: "confirmed", updatedAt: nowIso },
    ],
    paymentHistory: [],
    createdAt: threeDaysAgo,
    updatedAt: nowIso,
  },
];

// ─── Cancel Requests ──────────────────────────────────────────────────────────
const CANCEL_REQUESTS = [
  {
    _id: "cancel-1",
    order: { _id: "order-1", code: "DH240501", status: "confirmed", totalAfterDiscountAndShipping: 299100, user: { name: "Nguyễn Văn Hùng", email: "hung.nguyen@gmail.com" }, payment: { method: "COD", paymentStatus: "pending" }, createdAt: threeDaysAgo },
    user: { name: "Nguyễn Văn Hùng", email: "hung.nguyen@gmail.com", phone: "0912345678", avatar: { url: "" } },
    reason: "Muốn đổi sang size lớn hơn",
    status: "pending",
    adminResponse: "",
    createdAt: nowIso,
    updatedAt: nowIso,
  },
];

// ─── Sessions ─────────────────────────────────────────────────────────────────
const SESSIONS = [
  {
    _id: "session-1",
    user: { _id: "customer-1", name: "Nguyễn Văn Hùng", email: "hung.nguyen@gmail.com", role: "user" },
    userAgent: "Mozilla/5.0 Chrome/124",
    ip: "116.102.42.10",
    createdAt: threeDaysAgo,
    device: { browser: { name: "Chrome" } },
  },
];

// ─── Export ───────────────────────────────────────────────────────────────────
export const mockAdminData = {
  brands: [BRAND_1],
  categories: CATEGORIES as typeof CATEGORIES,
  colors: COLORS as typeof COLORS,
  sizes: SIZES as typeof SIZES,
  products: PRODUCTS as typeof PRODUCTS,
  variants: VARIANTS as typeof VARIANTS,
  coupons: COUPONS,
  users: [USER_ADMIN, USER_CUSTOMER],
  sessions: SESSIONS,
  orders: ORDERS,
  cancelRequests: CANCEL_REQUESTS,
};

// ─── CRUD helpers ─────────────────────────────────────────────────────────────
export const mockResponse = <T>(data: T) => Promise.resolve({ data });

export const buildEntity = <T extends { _id: string }>(
  collection: T[],
  item: Partial<T>,
  prefix: string
) => {
  const entity = {
    ...item,
    _id: createId(prefix),
    createdAt: nowIso,
    updatedAt: nowIso,
  } as unknown as T;
  collection.push(entity);
  return entity;
};

export const markDeleted = <T extends { _id: string; deletedAt?: string | null }>(
  collection: T[],
  id: string
) => {
  const found = collection.find((item) => item._id === id);
  if (found) found.deletedAt = new Date().toISOString();
  return found;
};

export const restoreDeleted = <T extends { _id: string; deletedAt?: string | null; updatedAt?: string }>(
  collection: T[],
  id: string
) => {
  const found = collection.find((item) => item._id === id);
  if (found) { found.deletedAt = null; found.updatedAt = new Date().toISOString(); }
  return found;
};

export const updateBasic = <T extends { _id: string; updatedAt?: string }>(
  collection: T[],
  id: string,
  payload: Partial<T>
) => {
  const found = collection.find((item) => item._id === id);
  if (!found) return null;
  Object.assign(found, payload, { updatedAt: new Date().toISOString() });
  return found;
};

export const toSlug = createSlug;
