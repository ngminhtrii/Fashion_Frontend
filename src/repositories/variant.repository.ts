import { axiosInstanceAuth } from "../utils/axiosIntance";

const VARIANT = "/api/v1/variants";

export const variantApi = {
  /**
   * Lấy danh sách các biến thể
   * @returns Danh sách các biến thể
   */
  getAllVariants: async () => {
    const res = await axiosInstanceAuth.get(VARIANT);
    return { ...res, data: res.data };
  },

  /**
   * Lấy danh sách các biến thể đã xóa
   * @returns Danh sách các biến thể đã xóa
   */
  getDeletedVariants: async () => {
    const res = await axiosInstanceAuth.get(`${VARIANT}/deleted`);
    return { ...res, data: res.data };
  },

  /**
   * Lấy thông tin của một biến thể
   * @param variantId - ID của biến thể
   * @returns Thông tin của một biến thể
   */
  getVariantById: async (variantId: string) => {
    const res = await axiosInstanceAuth.get(`${VARIANT}/${variantId}`);
    return { ...res, data: res.data };
  },

  /**
   * Lấy danh sách các biến thể theo ID sản phẩm
   * @param productId - ID sản phẩm
   * @returns Danh sách các biến thể theo ID sản phẩm
   */
  getByProductId: async (productId: string) => {
    const res = await axiosInstanceAuth.get(`${VARIANT}/product/${productId}`);
    return { ...res, data: res.data };
  },

  /**
   * Tạo mới một biến thể
   * @param data - Dữ liệu của biến thể
   * @returns Biến thể
   */
  createVariant: async (data: unknown) => {
    const res = await axiosInstanceAuth.post(VARIANT, data);
    return { ...res, data: res.data };
  },

  /**
   * Cập nhật thông tin của một biến thể
   * @param variantId - ID của biến thể
   * @param data - Dữ liệu của biến thể
   * @returns Biến thể
   */
  updateVariant: async (variantId: string, data: unknown) => {
    const res = await axiosInstanceAuth.put(`${VARIANT}/${variantId}`, data);
    return { ...res, data: res.data };
  },

  /**
   * Xóa một biến thể
   * @param variantId - ID của biến thể
   * @returns Biến thể
   */
  deleteVariant: async (variantId: string) => {
    const res = await axiosInstanceAuth.delete(`${VARIANT}/${variantId}`);
    return { ...res, data: res.data };
  },

  /**
   * Khôi phục một biến thể đã xóa
   * @param variantId - ID của biến thể
   * @returns Biến thể
   */
  restoreVariant: async (variantId: string) => {
    const res = await axiosInstanceAuth.post(`${VARIANT}/${variantId}/restore`);
    return { ...res, data: res.data };
  },

  /**
   * Cập nhật trạng thái của một biến thể
   * @param variantId - ID của biến thể
   * @param isActive - Trạng thái của biến thể
   * @returns Biến thể
   */
  updateStatus: async (variantId: string, isActive: boolean) => {
    const res = await axiosInstanceAuth.patch(
      `${VARIANT}/${variantId}/status`,
      { isActive },
    );
    return { ...res, data: res.data };
  },
};
