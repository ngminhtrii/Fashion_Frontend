export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  maxDiscount?: number;
  minOrderValue: number;
  startDate: string;
  endDate: string;
  maxUses?: number;
  currentUses: number;
  status: "active" | "inactive" | "expired" | "archived";
  isPublic: boolean;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserCouponDto {
  id: string;
  user: string;
  coupon: Coupon;
  collectedAt: string;
  usedAt?: string;
  isUsed: boolean;
}

export interface UserCouponApiRow {
  id: string;
  userId: string;
  couponId: string;
  collectedAt: string;
  usedAt?: string | null;
  isUsed: boolean;
  couponCode: string;
  couponDescription: string;
  couponType: string;
  couponValue: number | string;
  couponMaxDiscount?: number | string | null;
  couponMinOrderValue: number | string;
  couponStartDate: string;
  couponEndDate: string;
  couponMaxUses?: number | null;
  couponCurrentUses: number | string;
  couponStatus: Coupon["status"];
  couponIsPublic: boolean;
  couponImageUrl?: string | null;
}

export interface SavedCoupon {
  id: string;
  couponId: string;
  collectedAt: string;
  usedAt?: string;
  isUsed: boolean;
  coupon: Coupon;
}

export interface AdminCouponMutationBody {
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
  image?: File | null;
}
