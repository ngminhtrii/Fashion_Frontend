/** Public / catalog coupon shape (snake_case, sau normalize từ API). */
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
