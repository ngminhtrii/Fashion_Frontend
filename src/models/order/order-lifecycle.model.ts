export type OrderLifecycleStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "awaiting_shipper"
  | "picked_up"
  | "delivering"
  | "delivered"
  | "delivery_failed"
  | "awaiting_retry"
  | "awaiting_return"
  | "cancelled"
  | "refunded";

export type PaymentLifecycleStatus =
  | "pending"
  | "unpaid"
  | "paid"
  | "failed"
  | "refunded"
  | "partial_refund";

export type ShippingLifecycleStatus =
  | "pending"
  | "packing"
  | "shipping"
  | "delivered"
  | "delivery_failed"
  | "returned";
