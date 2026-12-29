import type {
  OrderLifecycleStatus,
  PaymentLifecycleStatus,
} from "./order-lifecycle.model";
import type { ReturnReasonCategory } from "../../constants/return-reason";

export interface ReturnRequest {
  id: string;
  order: {
    id: string;
    code: string;
    status: OrderLifecycleStatus;
    totalAfterDiscountAndShipping: number;
    user?: { name: string; email: string };
    payment?: {
      method: "COD" | "VNPAY";
      paymentStatus: PaymentLifecycleStatus;
    };
    createdAt?: string;
  };
  user: {
    name: string;
    email: string;
    phone?: string;
    avatar?: { url: string };
  };
  reasonCategory: ReturnReasonCategory;
  description: string;
  status: "pending" | "approved" | "rejected" | "completed";
  adminResponse?: string;
  customerReturnTracking?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}