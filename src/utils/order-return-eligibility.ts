import type { Order } from "../models/order/order.model";
import { ORDER_STATUS } from "../constants/order-status";
import { RETURN_REQUEST_WINDOW_DAYS } from "../constants/return-reason";

export function canRequestOrderReturn(order: Order): boolean {
  if (order.status !== ORDER_STATUS.DELIVERED) return false;
  if (order.hasReturnRequest) return false;
  const ps = String(order.payment?.paymentStatus ?? "").toLowerCase();
  if (ps !== "paid") return false;
  if (!order.deliveredAt) return false;
  const deadline = new Date(order.deliveredAt);
  deadline.setDate(deadline.getDate() + RETURN_REQUEST_WINDOW_DAYS);
  return Date.now() <= deadline.getTime();
}