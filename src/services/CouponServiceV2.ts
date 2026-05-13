import { axiosInstanceAuth, axiosInstance } from "../utils/axiosIntance";
import {
  serverCouponToPublicCoupon,
  type ServerCouponRecord,
} from "./couponNormalize";

export type { Coupon } from "../model/coupon.model";
import type { Coupon } from "../model/coupon.model";

const COUPONS_BASE = "/api/v1/coupons";

export interface UserCoupon {
  _id: string;
  user: string;
  coupon: Coupon;
  collectedAt: string;
  usedAt?: string;
  isUsed: boolean;
}

export interface CouponQuery {
  page?: number;
  limit?: number;
  code?: string;
  type?: "percent" | "fixed" | "all";
  status?: "active" | "inactive" | "expired" | "archived";
  isPublic?: boolean;
  sort?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
}

export interface PublicCouponsResponse {
  success: boolean;
  message: string;
  coupons: Coupon[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function mapCouponListPayload(raw: {
  success?: boolean;
  message?: string;
  data?: ServerCouponRecord[];
  pagination?: PublicCouponsResponse["pagination"];
}): PublicCouponsResponse {
  const coupons = Array.isArray(raw.data)
    ? raw.data.map((row) => serverCouponToPublicCoupon(row))
    : [];
  return {
    success: Boolean(raw.success),
    message: raw.message || "",
    coupons,
    pagination: raw.pagination,
  };
}

export const publicCouponService = {
  getPublicCoupons: async (
    params: CouponQuery = {},
  ): Promise<{ data: PublicCouponsResponse }> => {
    const apiParams: Record<string, string | number> = {};
    if (params.page != null) apiParams.page = params.page;
    if (params.limit != null) apiParams.limit = params.limit;
    if (params.type && params.type !== "all") apiParams.type = params.type;

    const res = await axiosInstance.get(`${COUPONS_BASE}/public`, {
      params: apiParams,
    });
    return {
      ...res,
      data: mapCouponListPayload(res.data),
    };
  },
};

export const userCouponService = {
  getUserCoupons: (
    params: CouponQuery = {},
  ): Promise<{ data: ApiResponse<unknown[]> }> =>
    axiosInstanceAuth.get(`${COUPONS_BASE}/my-coupons`, { params }),

  /** Backend expects `{ code }` (mã in hoa). */
  collectCoupon: (code: string): Promise<{ data: ApiResponse<unknown> }> =>
    axiosInstanceAuth.post(`${COUPONS_BASE}/collect`, {
      code: code.trim().toUpperCase(),
    }),

  verifyCoupon: (
    code: string,
    orderValue: number,
  ): Promise<{
    data: ApiResponse<{ coupon: ServerCouponRecord; discount: number }>;
  }> =>
    axiosInstanceAuth.post(`${COUPONS_BASE}/validate`, {
      code: code.trim().toUpperCase(),
      orderValue,
    }),
};

export const adminCouponService = {
  getAllCoupons: async (
    params: CouponQuery = {},
  ): Promise<{ data: ApiResponse<Coupon[]> }> => {
    const res = await axiosInstanceAuth.get(COUPONS_BASE, { params });
    const raw = res.data as {
      success: boolean;
      message: string;
      data?: ServerCouponRecord[];
      pagination?: ApiResponse["pagination"];
    };
    const coupons = Array.isArray(raw.data)
      ? raw.data.map((row) => serverCouponToPublicCoupon(row))
      : [];
    return {
      ...res,
      data: {
        success: raw.success,
        message: raw.message,
        data: coupons,
        pagination: raw.pagination,
      },
    };
  },

  getCouponById: async (id: string): Promise<{ data: ApiResponse<Coupon> }> => {
    const res = await axiosInstanceAuth.get(`${COUPONS_BASE}/${id}`);
    const raw = res.data as {
      success: boolean;
      message: string;
      data?: ServerCouponRecord;
    };
    const coupon = raw.data ? serverCouponToPublicCoupon(raw.data) : undefined;
    return {
      ...res,
      data: {
        success: raw.success,
        message: raw.message,
        data: coupon,
      },
    };
  },

  createCoupon: (
    body: Record<string, unknown>,
  ): Promise<{ data: ApiResponse<ServerCouponRecord> }> =>
    axiosInstanceAuth.post(COUPONS_BASE, body),

  updateCoupon: (
    id: string,
    body: Record<string, unknown>,
  ): Promise<{ data: ApiResponse<ServerCouponRecord> }> =>
    axiosInstanceAuth.put(`${COUPONS_BASE}/${id}`, body),

  deleteCoupon: (id: string): Promise<{ data: ApiResponse<null> }> =>
    axiosInstanceAuth.delete(`${COUPONS_BASE}/${id}`),

  updateCouponStatus: (
    id: string,
    status: "active" | "inactive" | "expired" | "archived",
  ): Promise<{ data: ApiResponse<ServerCouponRecord> }> =>
    axiosInstanceAuth.put(`${COUPONS_BASE}/${id}`, { status }),
};

export const couponApi = {
  getPublicCoupons: publicCouponService.getPublicCoupons,
  getUserCoupons: userCouponService.getUserCoupons,
  collectCoupon: userCouponService.collectCoupon,
  verifyCoupon: userCouponService.verifyCoupon,
  adminGetCoupons: adminCouponService.getAllCoupons,
  adminGetCouponById: adminCouponService.getCouponById,
  adminCreateCoupon: adminCouponService.createCoupon,
  adminUpdateCoupon: adminCouponService.updateCoupon,
  adminDeleteCoupon: adminCouponService.deleteCoupon,
};

export default userCouponService;
