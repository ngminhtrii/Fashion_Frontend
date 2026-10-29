import type { Order } from "../order/order.model";

export interface OrdersResponse {
  success: boolean;
  message: string;
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  stats: {
    pending: number;
    confirmed: number;
    shipping: number;
    delivered: number;
    failed: number;
    cancelled: number;
    total: number;
  };
}
