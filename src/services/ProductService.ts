import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";

const normalizeEntity = (entity: any): any => {
  if (!entity || typeof entity !== "object") return entity;
  if (Array.isArray(entity)) return entity.map(normalizeEntity);

  const normalized: Record<string, any> = {};

  Object.entries(entity).forEach(([key, value]) => {
    const nextKey = key === "publicId" ? "public_id" : key;
    normalized[nextKey] = normalizeEntity(value);
  });

  return normalized;
};

const normalizeProduct = (product: any): any => {
  const normalized = normalizeEntity(product);
  if (
    !normalized ||
    typeof normalized !== "object" ||
    Array.isArray(normalized)
  ) {
    return normalized;
  }

  if (!normalized?.product_id) {
    normalized.product_id = normalized?.id || normalized?._id || "";
  }
  if (!normalized?.category_id) {
    normalized.category_id =
      normalized?.category?.category_id ||
      normalized?.category?.id ||
      normalized?.categoryId ||
      "";
  }
  if (!normalized?.brand_id) {
    normalized.brand_id =
      normalized?.brand?.brand_id ||
      normalized?.brand?.id ||
      normalized?.brandId ||
      "";
  }
  if (normalized?.stockStatus && !normalized?.stock_status) {
    normalized.stock_status = normalized.stockStatus;
  }
  if (
    typeof normalized?.isActive === "boolean" &&
    typeof normalized?.is_active !== "boolean"
  ) {
    normalized.is_active = normalized.isActive;
  }
  if (normalized?.variantSummary && !normalized?.variant_summary) {
    normalized.variant_summary = normalized.variantSummary;
  }
  if (normalized?.category_id && !normalized?.category) {
    normalized.category = normalized.category_id;
  }
  if (normalized?.brand_id && !normalized?.brand) {
    normalized.brand = normalized.brand_id;
  }

  return normalized;
};

const normalizeApiResponse = (payload: any) => {
  if (!payload || typeof payload !== "object") return payload;
  return {
    ...payload,
    data: Array.isArray(payload.data)
      ? payload.data.map(normalizeProduct)
      : normalizeProduct(payload.data),
    product: normalizeProduct(payload.product),
    products: Array.isArray(payload.products)
      ? payload.products.map(normalizeProduct)
      : payload.products,
  };
};

const toAdminPayload = (data: any) => {
  const payload = { ...data };
  if (payload.category) {
    payload.category_id = payload.category;
    delete payload.category;
  }
  if (payload.brand) {
    payload.brand_id = payload.brand;
    delete payload.brand;
  }
  return payload;
};

export const productApi = {
  getAll: async (params?: Record<string, any>) => {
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
    return {
      ...res,
      data: {
        ...normalized,
        product: normalized.data || normalized.product || null,
      },
    };
  },
  create: async (data: any) => {
    const res = await axiosInstanceAuth.post(
      "/api/v1/admin/products",
      toAdminPayload(data),
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  update: async (id: string, data: any) => {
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
    data: { is_active: boolean; cascade?: boolean },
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
  getAllProductUser: async (params?: Record<string, any>) => {
    const res = await axiosInstance.get("/api/v1/products", { params });
    return { ...res, data: normalizeApiResponse(res.data) };
  },
  getAllProductNew: async (params?: Record<string, any>) => {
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
    params?: Record<string, any>,
  ) => {
    const res = await axiosInstance.get(
      `/api/v1/products/related/${productId}`,
      { params },
    );
    return { ...res, data: normalizeApiResponse(res.data) };
  },
};
