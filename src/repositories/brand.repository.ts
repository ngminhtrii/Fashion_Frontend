import type {
  BrandStatusUpdatePayload,
  CreateBrandBody,
  UpdateBrandBody,
} from "../models/brand.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

export const brandApi = {
  getBrands: async () => {
    return axiosInstanceAuth.get("/api/v1/brands");
  },
  getBrandById: async (id: string) => {
    return axiosInstanceAuth.get(`/api/v1/brands/${id}`);
  },
  getDeleted: async () => {
    return axiosInstanceAuth.get("/api/v1/brands/deleted");
  },
  create: async (data: CreateBrandBody) => {
    return axiosInstanceAuth.post("/api/v1/brands", data);
  },
  update: async (id: string, data: UpdateBrandBody) => {
    return axiosInstanceAuth.put(`/api/v1/brands/${id}`, data);
  },
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`/api/v1/brands/${id}`);
  },
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`/api/v1/brands/${id}/restore`);
  },
  updateStatus: async (id: string, data: BrandStatusUpdatePayload) => {
    return axiosInstanceAuth.patch(`/api/v1/brands/${id}/status`, data);
  },
};
