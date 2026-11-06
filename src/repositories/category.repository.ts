import { axiosInstanceAuth } from "../utils/axiosIntance";

const CATEGORIES = "/api/v1/categories";

export const categoryApi = {
  /**
   * Lấy danh sách các danh mục
   * @returns {Promise<AxiosResponse<Category[]>>}
   */
  getAll: async (params?: { page?: number; limit?: number }) => {
    return axiosInstanceAuth.get(CATEGORIES, {
      params: { limit: 100, ...params },
    });
  },

  /**
   * Lấy danh sách các danh mục đã xóa
   * @returns {Promise<AxiosResponse<Category[]>>}
   */
  getDeleted: async (params?: { page?: number; limit?: number }) => {
    return axiosInstanceAuth.get(`${CATEGORIES}/deleted`, {
      params: { limit: 100, ...params },
    });
  },

  /**
   * Lấy thông tin của một danh mục
   * @param id - ID của danh mục
   * @returns {Promise<AxiosResponse<Category>>}
   */
  getById: async (id: string) => {
    return axiosInstanceAuth.get(`${CATEGORIES}/${id}`);
  },

  /**
   * Tạo mới một danh mục
   * @param data - Dữ liệu của danh mục
   * @returns {Promise<AxiosResponse<Category>>}
   */
  create: async (data: Record<string, unknown>) => {
    return axiosInstanceAuth.post(CATEGORIES, data);
  },

  /**
   * Cập nhật thông tin của một danh mục
   * @param id - ID của danh mục
   * @param data - Dữ liệu của danh mục
   * @returns {Promise<AxiosResponse<Category>>}
   */
  update: async (id: string, data: Record<string, unknown>) => {
    return axiosInstanceAuth.put(`${CATEGORIES}/${id}`, data);
  },

  /**
   * Xóa một danh mục
   * @param id - ID của danh mục
   * @returns {Promise<AxiosResponse<void>>}
   */
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`${CATEGORIES}/${id}`);
  },

  /**
   * Khôi phục một danh mục đã xóa
   * @param id - ID của danh mục
   * @returns {Promise<AxiosResponse<void>>}
   */
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`${CATEGORIES}/${id}/restore`);
  },

  /**
   * Cập nhật trạng thái của một danh mục
   * @param id - ID của danh mục
   * @param data - Dữ liệu của danh mục
   * @returns {Promise<AxiosResponse<void>>}
   */
  updateStatus: async (
    id: string,
    data: { is_active: boolean; cascade?: boolean },
  ) => {
    return axiosInstanceAuth.patch(`${CATEGORIES}/${id}/status`, data);
  },
};
