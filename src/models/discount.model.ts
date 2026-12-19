/** Dòng coupon trong admin (camelCase, map từ API). */
export interface Discount {
  id: string;
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  maxDiscount?: number;
  minOrderValue: number;
  startDate: string;
  endDate: string;
  maxUses: number;
  currentUses: number;
  status: string;
  displayStatus: string;
  isPublic: boolean;
  imageUrl?: string | null;
}
