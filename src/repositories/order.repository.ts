import type { CancelOrderRequest } from "../models/request/cancel-order-request.model";
import type { CreateOrderRequest } from "../models/request/create-order-request.model";
import type { OrderQuery } from "../models/request/order-query-request.model";
import type { VnpayCallbackParams } from "../models/request/vnpay-callback-params.model";
import type {
  CancelOrderResponse,
  CancelRequestsResponse,
} from "../models/response/order-cancel-api-response.model";
import type { CreateOrderResponse } from "../models/response/create-order-response.model";
import type { OrderDetailResponse } from "../models/response/order-detail-response.model";
import type { OrdersListApiBody } from "../models/response/orders-list-api-body.model";
import type { OrdersResponse } from "../models/response/orders-response.model";
import type { VnpayResponse } from "../models/response/vnpay-response.model";
import { axiosInstanceAuth, axiosInstance } from "../utils/axiosIntance";

const ORDERS = "/api/v1/orders";

export const userOrderService = {
  /**
   * Lấy danh sách đơn hàng
   * @param params - Các tham số query
   * @returns Danh sách đơn hàng
   */
  getOrders: (params: OrderQuery = {}) =>
    axiosInstanceAuth.get<OrdersListApiBody | OrdersResponse>(`${ORDERS}`, {
      params,
    }),

  /**
   * Tạo đơn hàng
   * @param data - Dữ liệu đơn hàng
   * @returns Đơn hàng
   */
  createOrder: (data: CreateOrderRequest) =>
    axiosInstanceAuth.post<CreateOrderResponse>(`${ORDERS}`, data),

  /**
   * Lấy chi tiết đơn hàng
   * @param orderId - ID đơn hàng
   * @returns Chi tiết đơn hàng
   */
  getOrderById: (orderId: string) =>
    axiosInstanceAuth.get<OrderDetailResponse>(`${ORDERS}/${orderId}`),

  /**
   * Hủy đơn hàng
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu hủy đơn hàng
   * @returns Đơn hàng
   */
  cancelOrder: (orderId: string, data: CancelOrderRequest) =>
    axiosInstanceAuth.post<CancelOrderResponse>(
      `${ORDERS}/${orderId}/cancel`,
      data,
    ),

  /**
   * Lấy danh sách yêu cầu hủy đơn hàng của người dùng
   * @param params - Các tham số query
   * @returns Danh sách yêu cầu hủy đơn hàng
   */
  getUserCancelRequests: (params?: {
    page?: number;
    limit?: number;
    status?: "pending" | "approved" | "rejected";
  }) =>
    axiosInstanceAuth.get<CancelRequestsResponse>(
      `${ORDERS}/user-cancel-requests`,
      { params },
    ),

  /**
   * Hoàn trả đơn hàng
   * @param orderId - ID đơn hàng
   * @returns Đơn hàng
   */
  repayOrder: (orderId: string) =>
    axiosInstanceAuth.post<CreateOrderResponse>(`${ORDERS}/${orderId}/repay`),
};

export const adminOrderService = {
  /**
   * Lấy danh sách đơn hàng
   * @param params - Các tham số query
   * @returns Danh sách đơn hàng
   */
  getAllOrders: (params: OrderQuery = {}) =>
    axiosInstanceAuth.get<OrdersResponse>(`${ORDERS}`, {
      params: {
        page: params.page,
        limit: params.limit,
        status: params.status,
        search: params.search,
        paymentStatus: params.paymentStatus,
        shippingStatus: params.shippingStatus,
        sort: params.sort,
      },
    }),

  /**
   * Lấy chi tiết đơn hàng
   * @param orderId - ID đơn hàng
   * @returns Chi tiết đơn hàng
   */
  getOrderDetail: (orderId: string) =>
    axiosInstanceAuth.get<OrderDetailResponse>(`${ORDERS}/${orderId}`),

  /**
   * Cập nhật trạng thái đơn hàng
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu cập nhật trạng thái đơn hàng
   * @returns Đơn hàng
   */
  updateOrderStatus: (
    orderId: string,
    data: {
      status: "confirmed" | "shipping" | "delivered";
      note?: string;
    },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(`${ORDERS}/${orderId}/status`, data),

  /**
   * Xác nhận đơn hàng
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu xác nhận đơn hàng
   * @returns Đơn hàng
   */
  confirmOrder: (
    orderId: string,
    data?: { note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(`${ORDERS}/${orderId}/confirm`, data ?? {}),

  /**
   * Cập nhật trạng thái vận chuyển đơn hàng
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu cập nhật trạng thái vận chuyển đơn hàng
   * @returns Đơn hàng
   */
  updateShippingStatus: (
    orderId: string,
    data: { status: string; note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(`${ORDERS}/${orderId}/shipping-status`, data),

  /**
   * Đánh dấu đơn hàng đã được giao
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu đánh dấu đơn hàng đã được giao
   * @returns Đơn hàng
   */
  markDelivered: (
    orderId: string,
    data?: { note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(`${ORDERS}/${orderId}/mark-delivered`, data ?? {}),

  /**
   * Đánh dấu đơn hàng đã thất bại
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu đánh dấu đơn hàng đã thất bại
   * @returns Đơn hàng
   */
  markDeliveryFailed: (
    orderId: string,
    data?: { note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(
      `${ORDERS}/${orderId}/mark-delivery-failed`,
      data ?? {},
    ),

  /**
   * Hoàn trả đơn hàng
   * @param orderId - ID đơn hàng
   * @param data - Dữ liệu hoàn trả đơn hàng
   * @returns Đơn hàng
   */
  refundOrder: (
    orderId: string,
    data: { partial?: boolean; note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.post(`${ORDERS}/${orderId}/refund`, data),

  /**
   * Lấy danh sách yêu cầu hủy đơn hàng
   * @param params - Các tham số query
   * @returns Danh sách yêu cầu hủy đơn hàng
   */
  getCancelRequests: (params?: {
    page?: number;
    limit?: number;
    status?: "pending" | "approved" | "rejected";
  }) =>
    axiosInstanceAuth.get<CancelRequestsResponse>(`${ORDERS}/cancel-requests`, {
      params,
    }),

  /**
   * Xử lý yêu cầu hủy đơn hàng
   * @param requestId - ID yêu cầu hủy đơn hàng
   * @param data - Dữ liệu xử lý yêu cầu hủy đơn hàng
   * @returns Đơn hàng
   */
  processCancelRequest: (
    requestId: string,
    data: {
      status: "approved" | "rejected";
      adminResponse?: string;
    },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.post(
      `${ORDERS}/cancel-requests/${requestId}/process`,
      data,
    ),
};

export const paymentService = {
  /**
   * Callback thanh toán VNPay
   * @param params - Các tham số query
   * @returns Thanh toán VNPay
   */
  vnpayCallback: (
    params: VnpayCallbackParams,
  ): Promise<{ data: VnpayResponse }> =>
    axiosInstance.get(`${ORDERS}/vnpay/callback`, { params }),

  /**
   * IPN thanh toán VNPay
   * @param data - Dữ liệu IPN thanh toán VNPay
   * @returns Thanh toán VNPay
   */
  vnpayIpn: (data: VnpayCallbackParams): Promise<{ data: VnpayResponse }> =>
    axiosInstance.post(`${ORDERS}/vnpay/ipn`, data),

  /**
   * Callback thanh toán VNPay test
   * @returns Thanh toán VNPay test
   */
  testVnpayCallback: (): Promise<{ data: VnpayResponse }> =>
    axiosInstance.get(`${ORDERS}/vnpay/test-callback`),
};
