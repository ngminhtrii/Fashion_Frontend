import { axiosInstanceAuth } from "../utils/axiosIntance";

const asObj = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;

const coerceNum = (v: unknown): unknown => {
  if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v)))
    return Number(v);
  return v;
};

const coerceSizeRow = (raw: unknown): unknown => {
  const row = asObj(raw);
  if (!row) return raw;
  const next: Record<string, unknown> = {
    ...row,
    quantity: coerceNum(row.quantity),
  };
  const size = asObj(row.size);
  if (size)
    next.size = { ...size, value: coerceNum(size.value) };
  return next;
};

const coerceImage = (raw: unknown): unknown => {
  const im = asObj(raw);
  if (!im) return raw;
  return { ...im, displayOrder: coerceNum(im.displayOrder) };
};

const coerceVariant = (raw: unknown): unknown => {
  if (!raw || typeof raw !== "object") return raw;
  if (Array.isArray(raw)) return raw.map(coerceVariant);
  const v = { ...(raw as Record<string, unknown>) };
  v.price = coerceNum(v.price);
  v.costPrice = coerceNum(v.costPrice);
  v.percentDiscount = coerceNum(v.percentDiscount);
  if (Array.isArray(v.sizes)) v.sizes = v.sizes.map(coerceSizeRow);
  if (Array.isArray(v.images)) v.images = v.images.map(coerceImage);
  return v;
};

const normalizeResponse = (payload: unknown) => {
  const source = asObj(payload) ?? {};
  const rawData = source.data;
  let data: unknown;
  let variants: unknown[] = [];
  if (Array.isArray(rawData)) {
    data = rawData.map(coerceVariant);
    variants = data as unknown[];
  } else if (rawData && typeof rawData === "object") {
    data = coerceVariant(rawData);
    variants = [data];
  } else {
    data = rawData;
  }
  const variant = Array.isArray(data) ? (data[0] ?? null) : data ?? null;
  return { ...source, data, variant, variants };
};

const toCreatePayload = (data: Record<string, unknown>) => ({
  productId: data.product,
  colorId: data.color,
  price: Number(data.price || 0),
  costPrice: Number(data.costPrice || 0),
  percentDiscount: Number(data.percentDiscount || 0),
  sizes: Array.isArray(data.sizes)
    ? data.sizes.map((s) => ({
        sizeId:
          typeof (s as { size?: unknown }).size === "string"
            ? (s as { size?: string }).size
            : (s as { size?: { id?: string; _id?: string } }).size?.id ||
              (s as { size?: { id?: string; _id?: string } }).size?._id,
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
          sizeId:
            typeof (s as { size?: unknown }).size === "string"
              ? (s as { size?: string }).size
              : (s as { size?: { id?: string; _id?: string } }).size?.id ||
                (s as { size?: { id?: string; _id?: string } }).size?._id,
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
        const o = asObj(v);
        return o && String(o.productId) === productId;
      });
      return { ...res, data: { ...normalized, variants: rows, data: rows } };
    }
    const res = await axiosInstanceAuth.get(
      `/api/v1/variants/product/${productId}`,
    );
    return { ...res, data: normalizeResponse(res.data) };
  },
  createVariant: async (data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.post(
      "/api/v1/variants",
      toCreatePayload(data),
    );
    return { ...res, data: normalizeResponse(res.data) };
  },
  updateVariant: async (variantId: string, data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.put(
      `/api/v1/variants/${variantId}`,
      toUpdatePayload(data),
    );
    return { ...res, data: normalizeResponse(res.data) };
  },
  deleteVariant: async (variantId: string) => {
    const res = await axiosInstanceAuth.delete(`/api/v1/variants/${variantId}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  restoreVariant: async (variantId: string) => {
    const res = await axiosInstanceAuth.post(
      `/api/v1/variants/${variantId}/restore`,
    );
    return { ...res, data: normalizeResponse(res.data) };
  },
  updateStatus: async (variantId: string, isActive: boolean) => {
    const res = await axiosInstanceAuth.patch(
      `/api/v1/variants/${variantId}/status`,
      { isActive },
    );
    return { ...res, data: normalizeResponse(res.data) };
  },
};
