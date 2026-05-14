import type { Order } from "../order/order.model";

export interface OrderDetailResponse {
  success: boolean;
  message: string;
  data: Order;
}
