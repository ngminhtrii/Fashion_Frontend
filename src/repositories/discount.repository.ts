import { axiosInstanceAuth } from "../utils/axiosIntance";
import { expandYmdToApiRange } from "./coupon-normalize.repository";

const BASE = "/api/v1/coupons";

export type AdminCouponMutationBody = {
  code: string;
  description: string;
  type: string;
  value: number;
  maxDiscount?: number;
  minOrderValue: number;
  startDate: string;
  endDate: string;
  maxUses?: number;
  isPublic: boolean;
};

function buildCouponBody(data: AdminCouponMutationBody) {
  const { startDate, endDate } = expandYmdToApiRange(
    data.startDate,
    data.endDate,
  );
  const body: Record<string, unknown> = {
    code: data.code,
    description: data.description,
    type: data.type,
    value: data.value,
    minOrderValue: data.minOrderValue,
    startDate,
    endDate,
    maxUses: data.maxUses,
    isPublic: data.isPublic,
  };
  if (data.type === "percent" && data.maxDiscount !== undefined) {
    body.maxDiscount = data.maxDiscount;
  }
  return body;
}

export const discountApi = {
  getAllAdminCoupons: (params?: { page?: number; limit?: number }) =>
    axiosInstanceAuth.get(BASE, {
      params: { page: 1, limit: 100, ...params },
    }),

  createAdminCoupon: (data: AdminCouponMutationBody) =>
    axiosInstanceAuth.post(BASE, buildCouponBody(data)),

  updateAdminCoupon: (couponId: string, data: AdminCouponMutationBody) =>
    axiosInstanceAuth.put(`${BASE}/${couponId}`, buildCouponBody(data)),

  deleteAdminCoupon: (couponId: string) =>
    axiosInstanceAuth.delete(`${BASE}/${couponId}`),

  updateAdminCouponStatus: (couponId: string, status: string) =>
    axiosInstanceAuth.put(`${BASE}/${couponId}`, { status }),
};
