import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";

export interface ProductImage {
  url: string;
  public_id: string;
  isMain: boolean;
  displayOrder: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: ProductImage[];
  category: {
    _id: string;
    name: string;
  };
  brand: {
    _id: string;
    name: string;
    logo?: {
      url: string;
      public_id: string;
    };
  };
  variants: string[] | any[];
  totalQuantity: number;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  isActive: boolean;
  rating: number;
  numReviews: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  deletedBy?: string | { _id: string; name?: string } | null;
  priceRange?: {
    min: number | null;
    max: number | null;
    isSinglePrice?: boolean;
  };
  originalPrice?: number;
  averageRating?: number;
  reviewCount?: number;
  isNew?: boolean;
  salePercentage?: number;
  variantSummary?: {
    total: number;
    active: number;
    colors: any[];
    colorCount: number;
    sizeCount: number;
    priceRange: {
      min: number | null;
      max: number | null;
      isSinglePrice: boolean;
    };
    discount: { hasDiscount: boolean; maxPercent: number };
  };
  price?: number;
  discountPercent?: number;
  hasDiscount?: boolean;
  maxDiscountPercent?: number;
  mainImage?: string;
  totalInventory?: number;
}

export interface ProductCardProduct {
  _id: string;
  name: string;
  slug?: string;
  images?: ProductImage[];
  category?: {
    _id: string;
    name: string;
  };
  brand?: {
    _id: string;
    name: string;
    logo?: {
      url: string;
      public_id: string;
    };
  };
  priceRange: {
    min: number;
    max: number;
    isSinglePrice?: boolean;
  };
  originalPrice?: number;
  averageRating: number;
  reviewCount: number;
  isNew?: boolean;
  salePercentage?: number;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  totalQuantity?: number;
  price?: number;
  discountPercent?: number;
  hasDiscount?: boolean;
  mainImage?: string;
}

export interface ProductListApiResponse {
  success?: boolean;
  message?: string;
  data?: Product[];
  products?: Product[];
  product?: Product;
}

const normalizeEntity = (entity: unknown): unknown => {
  if (entity === null || entity === undefined) return entity;
  if (typeof entity !== "object") return entity;
  if (Array.isArray(entity)) return entity.map(normalizeEntity);

  const normalized: Record<string, unknown> = {};

  Object.entries(entity as Record<string, unknown>).forEach(([key, value]) => {
    const nextKey =
      key === "public_id"
        ? "publicId"
        : key === "is_main"
          ? "isMain"
          : key === "display_order"
            ? "displayOrder"
            : key;
    normalized[nextKey] = normalizeEntity(value);
  });

  return normalized;
};

const normalizeProduct = (product: unknown): unknown => {
  const normalized = normalizeEntity(product);
  if (
    normalized === null ||
    normalized === undefined ||
    typeof normalized !== "object" ||
    Array.isArray(normalized)
  ) {
    return normalized;
  }

  const n = normalized as Record<string, unknown>;
  if (!n.id) n.id = (typeof n._id === "string" ? n._id : "") || "";
  if (!n.categoryId) {
    const cat = n.category;
    const catId =
      cat &&
      typeof cat === "object" &&
      !Array.isArray(cat) &&
      typeof (cat as Record<string, unknown>).id === "string"
        ? (cat as Record<string, unknown>).id
        : typeof n.category_id === "string"
          ? n.category_id
          : "";
    n.categoryId = catId;
  }
  if (!n.brandId) {
    const brand = n.brand;
    const brandId =
      brand &&
      typeof brand === "object" &&
      !Array.isArray(brand) &&
      typeof (brand as Record<string, unknown>).id === "string"
        ? (brand as Record<string, unknown>).id
        : typeof n.brand_id === "string"
          ? n.brand_id
          : "";
    n.brandId = brandId;
  }
  if (n.stock_status != null && n.stockStatus == null) {
    n.stockStatus = n.stock_status;
  }
  if (typeof n.is_active === "boolean" && typeof n.isActive !== "boolean") {
    n.isActive = n.is_active;
  }
  if (n.variant_summary != null && n.variantSummary == null) {
    n.variantSummary = normalizeEntity(n.variant_summary);
  }

  return n;
};

const normalizeApiResponse = (payload: unknown): unknown => {
  if (!payload || typeof payload !== "object") return payload;
  const p = payload as Record<string, unknown>;
  return {
    ...p,
    data: Array.isArray(p.data)
      ? p.data.map((item: unknown) => normalizeProduct(item))
      : normalizeProduct(p.data),
    product: normalizeProduct(p.product),
    products: Array.isArray(p.products)
      ? p.products.map((item: unknown) => normalizeProduct(item))
      : p.products,
  };
};

const toAdminPayload = (data: unknown): Record<string, unknown> => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {};
  }
  const payload: Record<string, unknown> = {
    ...(data as Record<string, unknown>),
  };
  if (
    payload.category != null &&
    payload.category !== "" &&
    !payload.categoryId
  ) {
    payload.categoryId = payload.category;
  }
  if (payload.brand != null && payload.brand !== "" && !payload.brandId) {
    payload.brandId = payload.brand;
  }
  delete payload.category;
  delete payload.brand;

  for (const key of ["categoryId", "brandId"] as const) {
    const raw = payload[key];
    if (raw === "" || raw == null) continue;
    const num = Number(raw);
    if (Number.isFinite(num)) payload[key] = num;
  }

  return payload;
};

/** Tham số query axios (chuỗi, số, boolean hoặc mảng giá trị đơn). */
export type ProductListQueryParams = Record<
  string,
  | string
  | number
  | boolean
  | undefined
  | ReadonlyArray<string | number | boolean>
>;

export const productApi = {
  getAll: async (params?: ProductListQueryParams) => {
    const res = await axiosInstanceAuth.get("/api/v1/admin/products", {
      params: { ...params, includeInactive: true },
    });
    return { ...res, data: normalizeApiResponse(res.data) as ProductListApiResponse };
  },
  getDeleted: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/admin/products/deleted");
    return { ...res, data: normalizeApiResponse(res.data) as ProductListApiResponse };
  },
  getDetailById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`/api/v1/admin/products/${id}`);
    const normalized = normalizeApiResponse(res.data);
    const normObj: Record<string, unknown> =
      normalized !== null &&
      normalized !== undefined &&
      typeof normalized === "object" &&
      !Array.isArray(normalized)
        ? { ...(normalized as Record<string, unknown>) }
        : {};
    const productPayload = (normObj.data as unknown) || normObj.product || null;
    return {
      ...res,
      data: {
        ...normObj,
        product: productPayload,
      },
    };
  },
  create: async (data: unknown) => {
    const res = await axiosInstanceAuth.post(
      "/api/v1/admin/products",
      toAdminPayload(data),
    );
    return { ...res, data: normalizeApiResponse(res.data) as ProductListApiResponse };
  },
  update: async (id: string, data: unknown) => {
    const res = await axiosInstanceAuth.put(
      `/api/v1/admin/products/${id}`,
      toAdminPayload(data),
    );
    return { ...res, data: normalizeApiResponse(res.data) as ProductListApiResponse };
  },
  delete: async (id: string) => {
    const res = await axiosInstanceAuth.delete(`/api/v1/admin/products/${id}`);
    return { ...res, data: normalizeApiResponse(res.data) as ProductListApiResponse };
  },
  restore: async (id: string) => {
    const res = await axiosInstanceAuth.post(
      `/api/v1/admin/products/${id}/restore`,
    );
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  updateStatus: async (
    id: string,
    data: { isActive: boolean; cascade?: boolean },
  ) => {
    const res = await axiosInstanceAuth.patch(
      `/api/v1/admin/products/${id}/status`,
      data,
    );
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  updateStockStatus: async (id: string) => {
    const res = await axiosInstanceAuth.post(
      `/api/v1/admin/products/${id}/update-stock-status`,
    );
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  getAllProductUser: async (
    params?: ProductListQueryParams,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>("/api/v1/products", {
      params,
    });
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  getAllProductNew: async (
    params?: ProductListQueryParams,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      "/api/v1/products/new-arrivals",
      {
        params,
      },
    );
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  getProductById: async (id: string): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(`/api/v1/products/${id}`);
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  getProductBySlug: async (
    slug: string,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      `/api/v1/products/slug/${slug}`,
    );
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
  getRelatedProducts: async (
    productId: string,
    params?: ProductListQueryParams,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      `/api/v1/products/related/${productId}`,
      { params },
    );
    return {
      ...res,
      data: normalizeApiResponse(res.data) as ProductListApiResponse,
    };
  },
};

const coerceNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  if (value && typeof value === "object") {
    const obj = value as { toNumber?: () => number; toString?: () => string };
    if (typeof obj.toNumber === "function") {
      try {
        const n = obj.toNumber();
        if (Number.isFinite(n)) return n;
      } catch {
        // no-op
      }
    }
    if (typeof obj.toString === "function") {
      const n = Number(obj.toString());
      if (Number.isFinite(n)) return n;
    }
  }
  return undefined;
};

export const convertToProductCardProduct = (
  product: Product,
): ProductCardProduct => {
  const summaryRange = product.variantSummary?.priceRange;
  const topRange = product.priceRange;

  const rawMin = coerceNumber(topRange?.min) ?? coerceNumber(summaryRange?.min);
  const rawMax = coerceNumber(topRange?.max) ?? coerceNumber(summaryRange?.max);
  const fallbackPrice = coerceNumber(product.price);

  const min = rawMin ?? fallbackPrice ?? 0;
  const max = rawMax ?? fallbackPrice ?? min;
  const isSinglePrice =
    topRange?.isSinglePrice ?? summaryRange?.isSinglePrice ?? min === max;

  const discountInfo = product.variantSummary?.discount;
  const discountPercent =
    coerceNumber(product.discountPercent) ??
    coerceNumber(product.maxDiscountPercent) ??
    coerceNumber(discountInfo?.maxPercent) ??
    0;
  const hasDiscount =
    typeof product.hasDiscount === "boolean"
      ? product.hasDiscount
      : (discountInfo?.hasDiscount ?? discountPercent > 0);
  const salePercentage =
    coerceNumber(product.salePercentage) ?? (hasDiscount ? discountPercent : 0);

  return {
    _id: product._id,
    name: product.name,
    slug: product.slug,
    images: product.images,
    category: product.category,
    brand: product.brand,
    priceRange: {
      min,
      max,
      isSinglePrice,
    },
    originalPrice: coerceNumber(product.originalPrice),
    averageRating:
      coerceNumber(product.averageRating) ?? coerceNumber(product.rating) ?? 0,
    reviewCount:
      coerceNumber(product.reviewCount) ?? coerceNumber(product.numReviews) ?? 0,
    isNew: product.isNew,
    salePercentage,
    stockStatus: product.stockStatus,
    totalQuantity: product.totalQuantity,
    price: fallbackPrice ?? min,
    discountPercent,
    hasDiscount,
    mainImage: product.mainImage,
  };
};

export const productAdminService = {
  getProducts: productApi.getAll,
  getDeletedProducts: productApi.getDeleted,
  getProductById: productApi.getDetailById,
  createProduct: productApi.create,
  updateProduct: productApi.update,
  deleteProduct: productApi.delete,
  restoreProduct: productApi.restore,
  updateProductStatus: productApi.updateStatus,
  updateStockStatus: productApi.updateStockStatus,
};

export const productPublicService = {
  getProducts: productApi.getAllProductUser,
  getNewArrivals: productApi.getAllProductNew,
  getProductById: productApi.getProductById,
  getProductBySlug: productApi.getProductBySlug,
  getRelatedProducts: productApi.getRelatedProducts,
};
