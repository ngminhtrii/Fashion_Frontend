import { axiosInstanceAuth } from "../utils/axiosIntance";

const COLORS = "/api/v1/colors";

export const colorApi = {
  /**
   * Lấy danh sách các màu sắc
   * @returns {Promise<AxiosResponse<Color[]>>}
   */
  getAll: async (params?: { page?: number; limit?: number }) => {
    return axiosInstanceAuth.get(COLORS, {
      params: { limit: 100, ...params },
    });
  },

  /**
   * Lấy danh sách các màu sắc đã xóa
   * @returns {Promise<AxiosResponse<Color[]>>}
   */
  getDeleted: async (params?: { page?: number; limit?: number }) => {
    return axiosInstanceAuth.get(`${COLORS}/deleted`, {
      params: { limit: 100, ...params },
    });
  },

  /**
   * Lấy thông tin của một màu sắc
   * @param id - ID của màu sắc
   * @returns {Promise<AxiosResponse<Color>>}
   */
  getById: async (id: string) => {
    return axiosInstanceAuth.get(`${COLORS}/${id}`);
  },
  /**
   * Tạo mới một màu sắc
   * @param data - Dữ liệu của màu sắc
   * @returns {Promise<AxiosResponse<Color>>}
   */
  create: async (data: Record<string, unknown>) => {
    return axiosInstanceAuth.post(COLORS, data);
  },

  /**
   * Cập nhật thông tin của một màu sắc
   * @param id - ID của màu sắc
   * @param data - Dữ liệu của màu sắc
   * @returns {Promise<AxiosResponse<Color>>}
   */
  update: async (id: string, data: Record<string, unknown>) => {
    return axiosInstanceAuth.put(`${COLORS}/${id}`, data);
  },

  /**
   * Xóa một màu sắc
   * @param id - ID của màu sắc
   * @returns {Promise<AxiosResponse<void>>}
   */
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`${COLORS}/${id}`);
  },

  /**
   * Khôi phục một màu sắc đã xóa
   * @param id - ID của màu sắc
   * @returns {Promise<AxiosResponse<void>>}
   */
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`${COLORS}/${id}/restore`);
  },
};
