export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PREPARING: "preparing",
  AWAITING_SHIPPER: "awaiting_shipper",
  PICKED_UP: "picked_up",
  DELIVERING: "delivering",
  DELIVERED: "delivered",
  DELIVERY_FAILED: "delivery_failed",
  AWAITING_RETRY: "awaiting_retry",
  AWAITING_RETURN: "awaiting_return",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  preparing: "Đang chuẩn bị hàng",
  awaiting_shipper: "Chờ shipper nhận đơn",
  picked_up: "Đã nhận hàng",
  delivering: "Đang giao hàng",
  delivered: "Giao thành công",
  delivery_failed: "Giao thất bại",
  awaiting_retry: "Chờ giao lại",
  awaiting_return: "Chờ hoàn hàng",
  cancelled: "Đã hủy",
  refunded: "Hoàn tiền",
};

export type OrderStatusActor = "system" | "admin" | "shipper";

export const ORDER_STATUS_ACTOR: Record<OrderStatus, OrderStatusActor> = {
  pending: "system",
  confirmed: "admin",
  preparing: "admin",
  awaiting_shipper: "admin",
  picked_up: "shipper",
  delivering: "shipper",
  delivered: "shipper",
  delivery_failed: "shipper",
  awaiting_retry: "admin",
  awaiting_return: "admin",
  cancelled: "admin",
  refunded: "admin",
};

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
  preparing: "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200",
  awaiting_shipper: "bg-orange-50 text-orange-800 ring-1 ring-orange-200",
  picked_up: "bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200",
  delivering: "bg-violet-50 text-violet-800 ring-1 ring-violet-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  delivery_failed: "bg-rose-50 text-rose-800 ring-1 ring-rose-200",
  awaiting_retry: "bg-amber-50 text-amber-900 ring-1 ring-amber-200",
  awaiting_return: "bg-stone-100 text-stone-700 ring-1 ring-stone-200",
  cancelled: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  refunded: "bg-orange-50 text-orange-900 ring-1 ring-orange-200",
};

const LEGACY_ORDER_STATUS: Record<string, OrderStatus> = {
  processing: ORDER_STATUS.PREPARING,
  shipping: ORDER_STATUS.DELIVERING,
  completed: ORDER_STATUS.DELIVERED,
};

export const ORDER_STATUS_VALUES = Object.values(ORDER_STATUS);

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUS_VALUES as string[]).includes(value);
}

export function normalizeOrderStatus(value: unknown): OrderStatus {
  const raw = String(value ?? ORDER_STATUS.PENDING);
  const mapped = LEGACY_ORDER_STATUS[raw] ?? raw;
  return isOrderStatus(mapped) ? mapped : ORDER_STATUS.PENDING;
}

export function orderStatusLabel(status: string): string {
  const key = normalizeOrderStatus(status);
  return ORDER_STATUS_LABEL[key] ?? status;
}

export function orderStatusStyle(status: string): string {
  const key = normalizeOrderStatus(status);
  return (
    ORDER_STATUS_STYLE[key] ?? "bg-slate-50 text-slate-700 ring-1 ring-slate-200"
  );
}
