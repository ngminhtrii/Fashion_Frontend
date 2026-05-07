import { axiosInstanceAuth } from "../utils/axiosIntance";

const normalize = (entity: any): any => {
  if (!entity || typeof entity !== "object") return entity;
  if (Array.isArray(entity)) return entity.map(normalize);

  const result: Record<string, any> = {};
  Object.entries(entity).forEach(([key, value]) => {
    const normalizedKey = key === "id" ? "_id" : key;
    result[normalizedKey] = normalize(value);
  });

  if (result.logoUrl && !result.logo) {
    result.logo = {
      url: result.logoUrl,
      public_id: result.logoPublicId || "",
    };
  }

  return result;
};

const normalizeResponse = (payload: any) => ({
  ...payload,
  data: Array.isArray(payload?.data) ? payload.data.map(normalize) : normalize(payload?.data),
});

export const brandApi = {
  getAll: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/brands");
    return { ...res, data: normalizeResponse(res.data) };
  },
  getDeleted: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/brands/deleted");
    return { ...res, data: normalizeResponse(res.data) };
  },
  // BrandLogoManager dùng res.data.brand.logo
  getById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`/api/v1/brands/${id}`);
    const normalized = normalizeResponse(res.data);
    return {
      ...res,
      data: {
        ...normalized,
        brand: normalized.data || null,
      },
    };
  },
  create: async (data: any) => {
    const res = await axiosInstanceAuth.post("/api/v1/brands", data);
    return { ...res, data: normalizeResponse(res.data) };
  },
  update: async (id: string, data: any) => {
    const res = await axiosInstanceAuth.put(`/api/v1/brands/${id}`, data);
    return { ...res, data: normalizeResponse(res.data) };
  },
  delete: async (id: string) => {
    const res = await axiosInstanceAuth.delete(`/api/v1/brands/${id}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  restore: async (id: string) => {
    const res = await axiosInstanceAuth.post(`/api/v1/brands/${id}/restore`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  updateStatus: async (id: string, data: { isActive: boolean; cascade?: boolean }) => {
    const res = await axiosInstanceAuth.patch(`/api/v1/brands/${id}/status`, data);
    return { ...res, data: normalizeResponse(res.data) };
  },
};
