import type {
  OrderLifecycleStatus,
  PaymentLifecycleStatus,
  ShippingLifecycleStatus,
} from "../order/order-lifecycle.model";

export interface OrderQuery {
  page?: number;
  limit?: number;
  status?: OrderLifecycleStatus | string;
  search?: string;
  sort?: string;
  paymentStatus?: PaymentLifecycleStatus | "not_paid";
  shippingStatus?: ShippingLifecycleStatus;
}
