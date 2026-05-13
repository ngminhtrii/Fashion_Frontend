import type { CartOrderPreviewResponse } from "./cart-order-preview-response.model";

export interface PreviewOrderResponse {
  success: boolean;
  message: string;
  preview: CartOrderPreviewResponse;
}
