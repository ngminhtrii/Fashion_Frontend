import { axiosInstanceAuth } from "../utils/axiosIntance";
import type { AddToCartRequest } from "../models/request/add-to-cart-request.model";
import type { PreviewOrderRequest } from "../models/request/preview-order-request.model";
import type { UpdateCartItemRequest } from "../models/request/update-cart-item-request.model";

export type { Cart, CartItem, CartPreviewLineItem } from "../models/cart.model";
export type { AddToCartRequest } from "../models/request/add-to-cart-request.model";
export type { PreviewOrderRequest } from "../models/request/preview-order-request.model";
export type { UpdateCartItemRequest } from "../models/request/update-cart-item-request.model";
export type { CartOrderPreviewResponse } from "../models/response/cart-order-preview-response.model";
export type { PreviewOrderResponse } from "../models/response/preview-order-response.model";
export type { CartApiResponse } from "../models/response/cart-api-response.model";

const CART = "/api/v1/cart";

export const cartApi = {
  /**
   * Lấy giỏ hàng hiện tại
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  getCart: () => axiosInstanceAuth.get(CART),

  /**
   * Thêm sản phẩm vào giỏ hàng
   * @param data - Dữ liệu của sản phẩm
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  addToCart: (data: AddToCartRequest) =>
    axiosInstanceAuth.post(`${CART}/items`, data),

  /**
   * Thêm nhiều sản phẩm vào giỏ (mua set / một phần set)
   */
  addToCartBatch: (items: AddToCartRequest[]) =>
    axiosInstanceAuth.post(`${CART}/items/batch`, { items }),

  /**
   * Cập nhật số lượng sản phẩm
   * @param itemId - ID của sản phẩm
   * @param data - Dữ liệu của sản phẩm
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  updateCartItem: (itemId: string, data: UpdateCartItemRequest) =>
    axiosInstanceAuth.put(`${CART}/items/${itemId}`, data),

  /**
   * Toggle chọn sản phẩm
   * @param itemId - ID của sản phẩm
   * @param isSelected - Trạng thái chọn của sản phẩm
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  toggleSelectCartItem: (itemId: string, isSelected: boolean) =>
    axiosInstanceAuth.patch(`${CART}/items/${itemId}/select`, {
      isSelected,
    }),

  /**
   * Xóa sản phẩm đã chọn
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  removeSelectedItems: () => axiosInstanceAuth.delete(`${CART}/items`),

  /**
   * Xóa một sản phẩm trong giỏ
   * @param itemId - ID của sản phẩm
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  removeCartItem: (itemId: string) =>
    axiosInstanceAuth.delete(`${CART}/items/${itemId}`),

  /**
   * Xóa toàn bộ giỏ hàng
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  clearCart: () => axiosInstanceAuth.delete(CART),

  /**
   * Xem trước đơn hàng trước khi tạo
   * @param data - Dữ liệu của đơn hàng
   * @returns {Promise<AxiosResponse<Cart>>}
   */
  previewBeforeOrder: (data: PreviewOrderRequest = {}) =>
    axiosInstanceAuth.post(`${CART}/preview`, data),
};
