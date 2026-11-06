import { axiosInstanceAuth } from "../utils/axiosIntance";

type CategoryType = "clothing" | "footwear" | "headwear" | "bag" | "belt";

const SIZE = "/api/v1/sizes";

export const sizeApi = {
  /**
   * Lấy danh sách các size
   * @param params - Các tham số query
   * @returns Danh sách các size
   */
  getAll: async (params?: {
    page?: number;
    limit?: number;
    type?: CategoryType;
  }) => {
    const res = await axiosInstanceAuth.get(SIZE, {
      params: { limit: 100, ...params },
    });
    return { ...res, data: res.data };
  },

  /**
   * Lấy danh sách các size đã xóa
   * @returns Danh sách các size đã xóa
   */
  getDeleted: async (params?: { page?: number; limit?: number }) => {
    const res = await axiosInstanceAuth.get(`${SIZE}/deleted`, {
      params: { limit: 100, ...params },
    });
    return { ...res, data: res.data };
  },

  /**
   * Lấy thông tin của một size
   * @param id - ID của size
   * @returns Thông tin của một size
   */
  getById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`${SIZE}/${id}`);
    return { ...res, data: res.data };
  },

  /**
   * Lấy danh sách các size theo loại
   * @param type - Loại của size
   * @returns Danh sách các size theo loại
   */
  getByType: async (type: string) => {
    const res = await axiosInstanceAuth.get(
      `${SIZE}/by-type/${encodeURIComponent(type)}`,
    );
    return { ...res, data: res.data };
  },

  /**
   * Tạo mới một size
   * @param data - Dữ liệu của size
   * @returns Size
   */
  create: async (data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.post(SIZE, data);
    return { ...res, data: res.data };
  },

  /**
   * Cập nhật thông tin của một size
   * @param id - ID của size
   * @param data - Dữ liệu của size
   * @returns Size
   */
  update: async (id: string, data: Record<string, unknown>) => {
    const res = await axiosInstanceAuth.put(`${SIZE}/${id}`, data);
    return { ...res, data: res.data };
  },

  /**
   * Xóa một size
   * @param id - ID của size
   * @returns Size
   */
  delete: async (id: string) => {
    const res = await axiosInstanceAuth.delete(`${SIZE}/${id}`);
    return { ...res, data: res.data };
  },

  /**
   * Khôi phục một size đã xóa
   * @param id - ID của size
   * @returns Size
   */
  restore: async (id: string) => {
    const res = await axiosInstanceAuth.post(`${SIZE}/${id}/restore`);
    return { ...res, data: res.data };
  },
};
