import type {
  BrandStatusUpdatePayload,
  CreateBrandBody,
  UpdateBrandBody,
} from "../models/brand.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

export const brandApi = {
  /**
   * Lấy danh sách các brand
   * @returns {Promise<AxiosResponse<Brand[]>>}
   */
  getBrands: async () => {
    return axiosInstanceAuth.get("/api/v1/brands");
  },
  /**
   * Lấy thông tin của một brand
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  getBrandById: async (id: string) => {
    return axiosInstanceAuth.get(`/api/v1/brands/${id}`);
  },
  /**
   * Lấy danh sách các brand đã xóa
   * @returns {Promise<AxiosResponse<Brand[]>>}
   */
  getDeleted: async () => {
    return axiosInstanceAuth.get("/api/v1/brands/deleted");
  },
  /**
   * Tạo mới một brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  create: async (data: CreateBrandBody) => {
    return axiosInstanceAuth.post("/api/v1/brands", data);
  },
  /**
   * Cập nhật thông tin của một brand
   * @param id - ID của brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  update: async (id: string, data: UpdateBrandBody) => {
    return axiosInstanceAuth.put(`/api/v1/brands/${id}`, data);
  },
  /**
   * Xóa một brand
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`/api/v1/brands/${id}`);
  },
  /**
   * Khôi phục một brand đã xóa
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`/api/v1/brands/${id}/restore`);
  },
  /**
   * Cập nhật trạng thái của một brand
   * @param id - ID của brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  updateStatus: async (id: string, data: BrandStatusUpdatePayload) => {
    return axiosInstanceAuth.patch(`/api/v1/brands/${id}/status`, data);
  },
};
