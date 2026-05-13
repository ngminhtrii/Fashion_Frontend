import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";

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
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  getDeleted: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/admin/products/deleted");
    return { ...res, data: normalizeApiResponse(res.data) };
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
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  update: async (id: string, data: unknown) => {
    const res = await axiosInstanceAuth.put(
      `/api/v1/admin/products/${id}`,
      toAdminPayload(data),
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  delete: async (id: string) => {
    const res = await axiosInstanceAuth.delete(`/api/v1/admin/products/${id}`);
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  restore: async (id: string) => {
    const res = await axiosInstanceAuth.post(
      `/api/v1/admin/products/${id}/restore`,
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  updateStatus: async (
    id: string,
    data: { isActive: boolean; cascade?: boolean },
  ) => {
    const res = await axiosInstanceAuth.patch(
      `/api/v1/admin/products/${id}/status`,
      data,
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  updateStockStatus: async (id: string) => {
    const res = await axiosInstanceAuth.post(
      `/api/v1/admin/products/${id}/update-stock-status`,
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  getAllProductUser: async (params?: ProductListQueryParams) => {
    const res = await axiosInstance.get("/api/v1/products", { params });
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  getAllProductNew: async (params?: ProductListQueryParams) => {
    const res = await axiosInstance.get("/api/v1/products/new-arrivals", {
      params,
    });
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  getProductById: async (id: string) => {
    const res = await axiosInstance.get(`/api/v1/products/${id}`);
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  getRelatedProducts: async (
    productId: string,
    params?: ProductListQueryParams,
  ) => {
    const res = await axiosInstance.get(
      `/api/v1/products/related/${productId}`,
      { params },
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
};
