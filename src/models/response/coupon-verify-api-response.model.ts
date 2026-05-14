import type { ServerCouponRecord } from "../../repositories/coupon-normalize.repository";

export interface CouponVerifyApiResponseData {
  coupon: ServerCouponRecord;
  discount: number;
}
