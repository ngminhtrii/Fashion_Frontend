import type { SavedCoupon } from "../models/coupon.model";

export function getAvailableSavedCoupons(
  savedCoupons: SavedCoupon[],
  now = Date.now(),
): SavedCoupon[] {
  return savedCoupons.filter(({ coupon, isUsed }) => {
    const startDate = new Date(coupon.startDate).getTime();
    const endDate = new Date(coupon.endDate).getTime();
    const hasUsageRemaining =
      coupon.maxUses == null || coupon.currentUses < coupon.maxUses;

    return (
      !isUsed &&
      coupon.status === "active" &&
      Number.isFinite(startDate) &&
      startDate <= now &&
      Number.isFinite(endDate) &&
      endDate >= now &&
      hasUsageRemaining
    );
  });
}
