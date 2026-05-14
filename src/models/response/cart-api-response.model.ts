import type { Cart } from "../cart.model";
import type { CartOrderPreviewResponse } from "./cart-order-preview-response.model";

export interface CartApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  cart?: Cart;
  preview?: CartOrderPreviewResponse;
}
