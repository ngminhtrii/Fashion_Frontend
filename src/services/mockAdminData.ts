const nowIso = new Date().toISOString();

const createId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

export const mockAdminData = {
  brands: [
    {
      _id: "brand-1",
      name: "Fashion Mock",
      slug: "fashion-mock",
      description: "Thuong hieu mock cho trang admin",
      logo: {
        url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
        public_id: "brand-logo-1",
      },
      isActive: true,
      deletedAt: null as string | null,
      deletedBy: null as string | null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ],
  categories: [
    {
      _id: "category-1",
      name: "Ao thun",
      slug: "ao-thun",
      description: "Danh muc mock",
      isActive: true,
      deletedAt: null as string | null,
      deletedBy: null as string | null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ],
  colors: [
    {
      _id: "color-1",
      name: "Den",
      code: "#111111",
      colors: ["#111111"],
      type: "solid" as "solid" | "half",
      deletedAt: null as string | null,
      deletedBy: null as string | null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ],
  sizes: [
    {
      _id: "size-1",
      value: 42,
      description: "Size 42",
      deletedAt: null as string | null,
      deletedBy: null as string | null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ],
  products: [
    {
      _id: "product-1",
      name: "Ao thun den basic",
      slug: "ao-thun-den-basic",
      description: "San pham mock cho admin",
      category: { _id: "category-1", name: "Ao thun" },
      brand: { _id: "brand-1", name: "Fashion Mock" },
      price: 199000,
      stockStatus: "in_stock" as "in_stock" | "low_stock" | "out_of_stock",
      isActive: true,
      deletedAt: null as string | null,
      variantSummary: {
        total: 1,
        active: 1,
        colors: ["color-1"],
        colorCount: 1,
        sizeCount: 1,
        priceRange: { min: 199000, max: 199000, isSinglePrice: true },
        discount: { hasDiscount: false, maxPercent: 0 },
      },
    },
  ],
  variants: [
    {
      _id: "variant-1",
      product: { _id: "product-1", name: "Ao thun den basic" },
      color: { _id: "color-1", name: "Den", code: "#111111", type: "solid" },
      price: 199000,
      costPrice: 120000,
      percentDiscount: 0,
      gender: "male",
      sizes: [{ size: { _id: "size-1", value: 42 }, quantity: 10 }],
      imagesvariant: [],
      isActive: true,
      deletedAt: null as string | null,
    },
  ],
  coupons: [
    {
      _id: "coupon-1",
      code: "MOCKADMIN",
      description: "Ma giam gia mock",
      type: "percent",
      value: 10,
      maxDiscount: 50000,
      minOrderValue: 100000,
      startDate: nowIso,
      endDate: nowIso,
      maxUses: 100,
      currentUses: 1,
      status: "active",
      isPublic: true,
    },
  ],
  users: [
    {
      _id: "mock-admin-id",
      name: "Admin Mock",
      email: "admin@fashionstore.vn",
      phone: "0909000000",
      avatar: { url: "" },
      role: "admin",
      isActive: true,
      isVerified: true,
      blockedAt: null as string | null,
    },
  ],
  sessions: [
    {
      _id: "session-1",
      user: {
        _id: "mock-admin-id",
        name: "Admin Mock",
        email: "admin@fashionstore.vn",
        role: "admin",
      },
      userAgent: "Chrome",
      ip: "127.0.0.1",
      createdAt: nowIso,
      device: { browser: { name: "Chrome" } },
    },
  ],
  orders: [
    {
      _id: "order-1",
      code: "DH0001",
      status: "pending",
      user: { _id: "mock-admin-id", name: "Admin Mock", email: "admin@fashionstore.vn" },
      shippingAddress: {
        name: "Admin Mock",
        phone: "0909000000",
        province: "HCM",
        district: "Quan 1",
        ward: "Ben Nghe",
        detail: "1 Nguyen Hue",
      },
      payment: { method: "COD", paymentStatus: "pending" },
      totalAfterDiscountAndShipping: 199000,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ],
  cancelRequests: [
    {
      _id: "cancel-1",
      order: {
        _id: "order-1",
        code: "DH0001",
        status: "pending",
        totalAfterDiscountAndShipping: 199000,
        user: { name: "Admin Mock", email: "admin@fashionstore.vn" },
        payment: { method: "COD", paymentStatus: "pending" },
      },
      user: {
        name: "Admin Mock",
        email: "admin@fashionstore.vn",
        phone: "0909000000",
        avatar: { url: "" },
      },
      reason: "Muon doi thong tin don hang",
      status: "pending",
      adminResponse: "",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ],
};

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
  } as T;
  collection.push(entity);
  return entity;
};

export const markDeleted = <T extends { _id: string; deletedAt?: string | null }>(
  collection: T[],
  id: string
) => {
  const found = collection.find((item) => item._id === id);
  if (found) {
    found.deletedAt = new Date().toISOString();
  }
  return found;
};

export const restoreDeleted = <
  T extends { _id: string; deletedAt?: string | null; updatedAt?: string }
>(
  collection: T[],
  id: string
) => {
  const found = collection.find((item) => item._id === id);
  if (found) {
    found.deletedAt = null;
    found.updatedAt = new Date().toISOString();
  }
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
