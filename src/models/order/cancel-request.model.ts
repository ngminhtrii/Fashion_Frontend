import type {
  OrderLifecycleStatus,
  PaymentLifecycleStatus,
} from "./order-lifecycle.model";

export interface CancelRequest {
  id: string;
  order: {
    id: string;
    code: string;
    status: OrderLifecycleStatus;
    totalAfterDiscountAndShipping: number;
    user: { name: string; email: string };
    payment: {
      method: "COD" | "VNPAY";
      paymentStatus: PaymentLifecycleStatus;
      transactionId?: string;
    };
    createdAt: string;
  };
  user: {
    name: string;
    email: string;
    phone: string;
    avatar?: { url: string };
  };
  reason: string;
  status: "pending" | "approved" | "rejected";
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}
