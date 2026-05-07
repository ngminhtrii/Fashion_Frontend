import { axiosInstanceAuth } from "../utils/axiosIntance";

const normalize = (entity: unknown): unknown => {
  if (!entity || typeof entity !== "object") return entity;
  if (Array.isArray(entity)) return entity.map(normalize);
  const result: Record<string, unknown> = {};
  Object.entries(entity).forEach(([key, value]) => {
    result[key === "id" ? "_id" : key] = normalize(value);
  });
  return result;
};

const normalizeResponse = (payload: unknown) => {
  const source =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  const data = source.data;
  return {
    ...source,
    data: Array.isArray(data) ? data.map(normalize) : normalize(data),
  };
};

export const colorApi = {
  getAll: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/colors");
    return { ...res, data: normalizeResponse(res.data) };
  },
  getDeleted: async () => {
    const res = await axiosInstanceAuth.get("/api/v1/colors/deleted");
    return { ...res, data: normalizeResponse(res.data) };
  },
  getById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`/api/v1/colors/${id}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  create: async (data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.post("/api/v1/colors", data);
    return { ...res, data: normalizeResponse(res.data) };
  },
  update: async (id: string, data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.put(`/api/v1/colors/${id}`, data);
    return { ...res, data: normalizeResponse(res.data) };
  },
  delete: async (id: string) => {
    const res = await axiosInstanceAuth.delete(`/api/v1/colors/${id}`);
    return { ...res, data: normalizeResponse(res.data) };
  },
  restore: async (id: string) => {
    const res = await axiosInstanceAuth.post(`/api/v1/colors/${id}/restore`);
    return { ...res, data: normalizeResponse(res.data) };
  },
};
