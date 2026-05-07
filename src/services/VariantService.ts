import { axiosInstanceAuth } from "../utils/axiosIntance";

const normalize = (entity: unknown): unknown => {
  if (!entity || typeof entity !== "object") return entity;
  if (Array.isArray(entity)) return entity.map(normalize);

  const result: Record<string, unknown> = {};
  Object.entries(entity).forEach(([key, value]) => {
    let nextKey = key;
    if (key === "id") nextKey = "_id";
    if (key === "publicId") nextKey = "public_id";
    if (key === "images") nextKey = "imagesvariant";
    result[nextKey] = normalize(value);
  });
  return result;
};

const normalizeResponse = (payload: unknown) => {
  const source =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  const data = normalize(source.data);
  return {
    ...source,
    data,
    variant: data,
    variants: Array.isArray(data) ? data : [],
  };
};

const toCreatePayload = (data: Record<string, unknown>) => ({
  productId: data.product,
  colorId: data.color,
  price: Number(data.price || 0),
  costPrice: Number(data.costPrice || 0),
  percentDiscount: Number(data.percentDiscount || 0),
  sizes: Array.isArray(data.sizes)
    ? data.sizes.map((s) => ({
        sizeId: (s as { size?: string }).size,
        quantity: Number((s as { quantity?: number | string }).quantity || 0),
      }))
    : [],
});

const toUpdatePayload = (data: Record<string, unknown>) => ({
  ...(data.color !== undefined ? { colorId: data.color } : {}),
  ...(data.price !== undefined ? { price: Number(data.price) } : {}),
  ...(data.costPrice !== undefined ? { costPrice: Number(data.costPrice) } : {}),
  ...(data.percentDiscount !== undefined
    ? { percentDiscount: Number(data.percentDiscount) }
    : {}),
  ...(Array.isArray(data.sizes)
    ? {
        sizes: data.sizes.map((s) => ({
          sizeId: (s as { size?: string }).size,
          quantity: Number((s as { quantity?: number | string }).quantity || 0),
        })),
      }
    : {}),
});

export const variantApi = {
  getAllVariants: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/variants");
    return { ...res, data: normalizeResponse(res.data) };
  },
  getDeletedVariants: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/variants/deleted");
    return { ...res, data: normalizeResponse(res.data) };
  },
  getVariantById: async (variantId: string) => {
    const res = await axiosInstanceAuth.get(`/api/v1/variants/${variantId}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  getByProductId: async (productId: string, includeDeleted = false) => {
    if (includeDeleted) {
      const res = await axiosInstanceAuth.get("/api/v1/variants/deleted");
      const normalized = normalizeResponse(res.data);
      const rows = (normalized.variants || []).filter((v) => {
        const pid = typeof (v as any).product === "string" ? (v as any).product : (v as any).product?._id;
        return pid === productId;
      });
      return { ...res, data: { ...normalized, variants: rows, data: rows } };
    }
    const res = await axiosInstanceAuth.get(`/api/v1/variants/product/${productId}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  createVariant: async (data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.post("/api/v1/variants", toCreatePayload(data));
    return { ...res, data: normalizeResponse(res.data) };
  },
  updateVariant: async (variantId: string, data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.put(`/api/v1/variants/${variantId}`, toUpdatePayload(data));
    return { ...res, data: normalizeResponse(res.data) };
  },
  deleteVariant: async (variantId: string) => {
    const res = await axiosInstanceAuth.delete(`/api/v1/variants/${variantId}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  restoreVariant: async (variantId: string) => {
    const res = await axiosInstanceAuth.post(`/api/v1/variants/${variantId}/restore`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  updateStatus: async (variantId: string, isActive: boolean) => {
    const res = await axiosInstanceAuth.patch(`/api/v1/variants/${variantId}/status`, { isActive });
    return { ...res, data: normalizeResponse(res.data) };
  },
};
