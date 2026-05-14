import type { OrdersResponse } from "./orders-response.model";

export interface OrdersListApiBody {
  success: boolean;
  message: string;
  data: unknown[];
  pagination: OrdersResponse["pagination"];
  stats?: OrdersResponse["stats"];
}
