import type { Coupon } from "../coupon.model";

export interface CouponVerifyApiResponseData {
  coupon: Coupon;
  discount: number;
}
