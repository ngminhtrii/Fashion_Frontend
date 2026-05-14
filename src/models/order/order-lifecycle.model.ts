export type OrderLifecycleStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipping"
  | "completed"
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
