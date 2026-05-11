import { axiosInstanceAuth } from "../utils/axiosIntance";

export const colorApi = {
  getAll: async () => {
    return axiosInstanceAuth.get("/api/v1/colors");
  },
  getDeleted: async () => {
    return axiosInstanceAuth.get("/api/v1/colors/deleted");
  },
  getById: async (id: string) => {
    return axiosInstanceAuth.get(`/api/v1/colors/${id}`);
  },
  create: async (data: Record<string, unknown>) => {
    return axiosInstanceAuth.post("/api/v1/colors", data);
  },
  update: async (id: string, data: Record<string, unknown>) => {
    return axiosInstanceAuth.put(`/api/v1/colors/${id}`, data);
  },
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`/api/v1/colors/${id}`);
  },
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`/api/v1/colors/${id}/restore`);
  },
};
