import { axiosInstanceAuth, axiosInstance } from "../utils/axiosIntance";
import type { ServerCouponRecord } from "./coupon-normalize.repository";
import type {
  CouponLifecycleStatus,
  CouponListQueryRequest,
} from "../models/request/coupon-list-query-request.model";
import type { CouponApiResponse } from "../models/response/coupon-api-response.model";
import type { CouponVerifyApiResponseData } from "../models/response/coupon-verify-api-response.model";

export type { Coupon, UserCouponDto } from "../models/coupon.model";
export type {
  CouponListQueryRequest,
  CouponDiscountTypeFilter,
  CouponLifecycleStatus,
} from "../models/request/coupon-list-query-request.model";
export type {
  CouponApiResponse,
  CouponApiPagination,
} from "../models/response/coupon-api-response.model";
export type { CouponVerifyApiResponseData } from "../models/response/coupon-verify-api-response.model";

const COUPONS_BASE = "/api/v1/coupons";

export const publicCouponService = {
  /**
   * Lấy danh sách mã giảm giá công khai
   * @param params - Các tham số truy vấn
   * @returns Danh sách mã giảm giá công khai
   */
  getPublicCoupons: (params: CouponListQueryRequest = {}) =>
    axiosInstance.get<CouponApiResponse<ServerCouponRecord[]>>(
      `${COUPONS_BASE}/public`,
      { params },
    ),
};

export const userCouponService = {
  /**
   * Lấy danh sách mã giảm giá của người dùng
   * @param params - Các tham số truy vấn
   * @returns Danh sách mã giảm giá của người dùng
   */
  getUserCoupons: (
    params: CouponListQueryRequest = {},
  ): Promise<{ data: CouponApiResponse<unknown[]> }> =>
    axiosInstanceAuth.get(`${COUPONS_BASE}/my-coupons`, { params }),

  /**
   * Thu thập mã giảm giá
   * @param code - Mã giảm giá
   * @returns Mã giảm giá
   */
  collectCoupon: (
    code: string,
  ): Promise<{ data: CouponApiResponse<unknown> }> =>
    axiosInstanceAuth.post(`${COUPONS_BASE}/collect`, {
      code: code.trim().toUpperCase(),
    }),

  /**
   * Xác thực mã giảm giá
   * @param code - Mã giảm giá
   * @param orderValue - Giá trị đơn hàng
   * @returns Mã giảm giá
   */
  verifyCoupon: (
    code: string,
    orderValue: number,
  ): Promise<{ data: CouponApiResponse<CouponVerifyApiResponseData> }> =>
    axiosInstanceAuth.post(`${COUPONS_BASE}/validate`, {
      code: code.trim().toUpperCase(),
      orderValue,
    }),
};

export const adminCouponService = {
  /**
   * Lấy danh sách mã giảm giá
   * @param params - Các tham số truy vấn
   * @returns Danh sách mã giảm giá
   */
  getAllCoupons: (params: CouponListQueryRequest = {}) =>
    axiosInstanceAuth.get<CouponApiResponse<ServerCouponRecord[]>>(
      COUPONS_BASE,
      { params },
    ),

  /**
   * Lấy mã giảm giá theo ID
   * @param id - ID của mã giảm giá
   * @returns Mã giảm giá
   */
  getCouponById: (id: string) =>
    axiosInstanceAuth.get<CouponApiResponse<ServerCouponRecord>>(
      `${COUPONS_BASE}/${id}`,
    ),

  /**
   * Tạo mã giảm giá
   * @param body - Dữ liệu của mã giảm giá
   * @returns Mã giảm giá
   */
  createCoupon: (
    body: Record<string, unknown>,
  ): Promise<{ data: CouponApiResponse<ServerCouponRecord> }> =>
    axiosInstanceAuth.post(COUPONS_BASE, body),

  /**
   * Cập nhật mã giảm giá
   * @param id - ID của mã giảm giá
   * @param body - Dữ liệu của mã giảm giá
   * @returns Mã giảm giá
   */
  updateCoupon: (
    id: string,
    body: Record<string, unknown>,
  ): Promise<{ data: CouponApiResponse<ServerCouponRecord> }> =>
    axiosInstanceAuth.put(`${COUPONS_BASE}/${id}`, body),

  /**
   * Xóa mã giảm giá
   * @param id - ID của mã giảm giá
   * @returns Mã giảm giá
   */
  deleteCoupon: (id: string): Promise<{ data: CouponApiResponse<null> }> =>
    axiosInstanceAuth.delete(`${COUPONS_BASE}/${id}`),

  /**
   * Cập nhật trạng thái của mã giảm giá
   * @param id - ID của mã giảm giá
   * @param status - Trạng thái của mã giảm giá
   * @returns Mã giảm giá
   */
  updateCouponStatus: (
    id: string,
    status: CouponLifecycleStatus,
  ): Promise<{ data: CouponApiResponse<ServerCouponRecord> }> =>
    axiosInstanceAuth.put(`${COUPONS_BASE}/${id}`, { status }),
};
