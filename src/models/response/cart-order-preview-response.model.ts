import type { CartPreviewLineItem } from "../cart.model";

export interface CartOrderPreviewResponse {
  items: number;
  itemsDetail: CartPreviewLineItem[];
  totalQuantity: number;
  subTotal: number;
  discount: number;
  shippingFee: number;
  totalPrice: number;
  couponApplied: boolean;
  couponDetail?: {
    code: string;
    type: "percent" | "percentage" | "fixed";
    value: number;
    maxDiscount?: number;
  };
}
