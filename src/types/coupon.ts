export interface Coupon {
  coupon_id: string;
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  max_discount?: number;
  min_order_value: number;
  start_date: string;
  end_date: string;
  max_uses?: number;
  current_uses: number;
  status: "active" | "inactive" | "expired" | "archived";
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCoupon {
  user_coupon_id: string;
  user_id: string;
  coupon: Coupon;
  collected_at: string;
  used_at?: string;
  is_used: boolean;
}

export interface CouponQuery {
  page?: number;
  limit?: number;
  code?: string;
  type?: "percent" | "fixed";
  status?: "active" | "inactive" | "expired" | "archived";
  isPublic?: boolean;
  sort?: string;
}
