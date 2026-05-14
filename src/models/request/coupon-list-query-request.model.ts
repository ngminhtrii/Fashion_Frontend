export type CouponDiscountTypeFilter = "percent" | "fixed" | "all";

export type CouponLifecycleStatus =
  | "active"
  | "inactive"
  | "expired"
  | "archived";

export interface CouponListQueryRequest {
  page?: number;
  limit?: number;
  code?: string;
  type?: CouponDiscountTypeFilter;
  status?: CouponLifecycleStatus;
  isPublic?: boolean;
  sort?: string;
}
