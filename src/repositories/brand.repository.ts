import type {
  BrandStatusUpdatePayload,
  CreateBrandBody,
  UpdateBrandBody,
} from "../models/brand.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

const BRANDS = "/api/v1/brands";

export const brandApi = {
  /**
   * Lấy danh sách các brand
   * @returns {Promise<AxiosResponse<Brand[]>>}
   */
  getBrands: async () => {
    return axiosInstanceAuth.get(BRANDS);
  },

  /**
   * Lấy thông tin của một brand
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  getBrandById: async (id: string) => {
    return axiosInstanceAuth.get(`${BRANDS}/${id}`);
  },

  /**
   * Lấy danh sách các brand đã xóa
   * @returns {Promise<AxiosResponse<Brand[]>>}
   */
  getDeleted: async () => {
    return axiosInstanceAuth.get(`${BRANDS}/deleted`);
  },

  /**
   * Tạo mới một brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  create: async (data: CreateBrandBody) => {
    return axiosInstanceAuth.post(BRANDS, data);
  },

  /**
   * Cập nhật thông tin của một brand
   * @param id - ID của brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  update: async (id: string, data: UpdateBrandBody) => {
    return axiosInstanceAuth.put(`${BRANDS}/${id}`, data);
  },

  /**
   * Xóa một brand
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`${BRANDS}/${id}`);
  },

  /**
   * Khôi phục một brand đã xóa
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`${BRANDS}/${id}/restore`);
  },

  /**
   * Cập nhật trạng thái của một brand
   * @param id - ID của brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  updateStatus: async (id: string, data: BrandStatusUpdatePayload) => {
    return axiosInstanceAuth.patch(`${BRANDS}/${id}/status`, data);
  },

  /**
   * Tải logo thương hiệu (multipart field: logo)
   */
  uploadLogo: async (id: string, formData: FormData) => {
    return axiosInstanceAuth.put(`${BRANDS}/${id}/logo`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * Xóa logo thương hiệu
   */
  removeLogo: async (id: string) => {
    return axiosInstanceAuth.delete(`${BRANDS}/${id}/logo`);
  },
};
