import { axiosInstanceAuth, axiosInstance } from "../utils/axiosIntance";
import type {
  AdminCouponMutationBody,
  Coupon,
  SavedCoupon,
  UserCouponApiRow,
} from "../models/coupon.model";
import type {
  CouponLifecycleStatus,
  CouponListQueryRequest,
} from "../models/request/coupon-list-query-request.model";
import type { CouponApiResponse } from "../models/response/coupon-api-response.model";
import type { CouponVerifyApiResponseData } from "../models/response/coupon-verify-api-response.model";

const COUPONS_BASE = "/api/v1/coupons";

const toNumber = (value: number | string | null | undefined) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const mapUserCouponRow = (row: UserCouponApiRow): SavedCoupon => ({
  id: row.id,
  couponId: row.couponId,
  collectedAt: row.collectedAt,
  usedAt: row.usedAt ?? undefined,
  isUsed: Boolean(row.isUsed),
  coupon: {
    id: row.couponId,
    code: row.couponCode,
    description: row.couponDescription,
    type: row.couponType === "percent" ? "percent" : "fixed",
    value: toNumber(row.couponValue),
    maxDiscount:
      row.couponMaxDiscount == null ? undefined : toNumber(row.couponMaxDiscount),
    minOrderValue: toNumber(row.couponMinOrderValue),
    startDate: row.couponStartDate,
    endDate: row.couponEndDate,
    maxUses: row.couponMaxUses ?? undefined,
    currentUses: toNumber(row.couponCurrentUses),
    status: row.couponStatus,
    isPublic: Boolean(row.couponIsPublic),
    imageUrl: row.couponImageUrl ?? null,
    createdAt: row.collectedAt,
    updatedAt: row.collectedAt,
  },
});

const toCouponFormData = (data: AdminCouponMutationBody) => {
  const form = new FormData();
  form.append("code", data.code);
  form.append("description", data.description);
  form.append("type", data.type);
  form.append("value", String(data.value));
  form.append("minOrderValue", String(data.minOrderValue));
  form.append("startDate", data.startDate);
  form.append("endDate", data.endDate);
  form.append("isPublic", String(data.isPublic));
  if (data.maxDiscount != null) {
    form.append("maxDiscount", String(data.maxDiscount));
  }
  if (data.maxUses != null) {
    form.append("maxUses", String(data.maxUses));
  }
  if (data.image) {
    form.append("image", data.image);
  }
  return form;
};

const multipartConfig = {
  transformRequest: [
    (payload: unknown, headers?: { delete?: (key: string) => void }) => {
      if (payload instanceof FormData && headers) {
        if (typeof headers.delete === "function") {
          headers.delete("Content-Type");
        } else {
          delete (headers as Record<string, unknown>)["Content-Type"];
          delete (headers as Record<string, unknown>)["content-type"];
        }
      }
      return payload;
    },
  ],
};

export const publicCouponService = {
  /**
   * Lấy danh sách mã giảm giá công khai
   * @param params - Các tham số truy vấn
   * @returns Danh sách mã giảm giá công khai
   */
  getPublicCoupons: (params: CouponListQueryRequest = {}) =>
    axiosInstance.get<CouponApiResponse<Coupon[]>>(`${COUPONS_BASE}/public`, {
      params,
    }),
};

export const userCouponService = {
  /**
   * Lấy danh sách mã giảm giá của người dùng
   * @param params - Các tham số truy vấn
   * @returns Danh sách mã giảm giá của người dùng
   */
  getUserCoupons: (
    params: CouponListQueryRequest = {},
  ): Promise<{ data: CouponApiResponse<UserCouponApiRow[]> }> =>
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
    axiosInstanceAuth.get<CouponApiResponse<Coupon[]>>(COUPONS_BASE, {
      params: { page: 1, limit: 100, ...params },
    }),

  /**
   * Tạo mã giảm giá
   * @param data - Dữ liệu của mã giảm giá
   * @returns Mã giảm giá
   */
  createCoupon: (
    data: AdminCouponMutationBody,
  ): Promise<{ data: CouponApiResponse<Coupon> }> =>
    axiosInstanceAuth.post(COUPONS_BASE, toCouponFormData(data), multipartConfig),

  /**
   * Cập nhật mã giảm giá
   * @param id - ID của mã giảm giá
   * @param data - Dữ liệu của mã giảm giá
   * @returns Mã giảm giá
   */
  updateCoupon: (
    id: string,
    data: AdminCouponMutationBody,
  ): Promise<{ data: CouponApiResponse<Coupon> }> =>
    axiosInstanceAuth.put(
      `${COUPONS_BASE}/${id}`,
      toCouponFormData(data),
      multipartConfig,
    ),

  /**
   * Xóa mã giảm giá
   * @param id - ID của mã giảm giá
   * @returns Mã giảm giá
   */
  deleteCoupon: (id: string): Promise<{ data: CouponApiResponse<null> }> =>
    axiosInstanceAuth.delete(`${COUPONS_BASE}/${id}`),

  /**
   * Khôi phục mã giảm giá đã lưu trữ
   * @param id - ID của mã giảm giá
   * @returns Mã giảm giá
   */
  restoreCoupon: (
    id: string,
  ): Promise<{ data: CouponApiResponse<Coupon> }> =>
    axiosInstanceAuth.post(`${COUPONS_BASE}/${id}/restore`),

  /**
   * Cập nhật trạng thái của mã giảm giá
   * @param id - ID của mã giảm giá
   * @param status - Trạng thái của mã giảm giá
   * @returns Mã giảm giá
   */
  updateCouponStatus: (
    id: string,
    status: CouponLifecycleStatus,
  ): Promise<{ data: CouponApiResponse<Coupon> }> =>
    axiosInstanceAuth.put(`${COUPONS_BASE}/${id}`, { status }),
};
