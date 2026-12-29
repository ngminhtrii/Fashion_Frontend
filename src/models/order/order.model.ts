import type {
  OrderLifecycleStatus,
  PaymentLifecycleStatus,
  ShippingLifecycleStatus,
} from "./order-lifecycle.model";
import type { OrderItem } from "./order-item.model";

export interface Order {
  id: string;
  /** Khi API trả document kiểu Mongo */
  _id?: string;
  code: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: {
      url: string;
      public_id: string;
    };
  };
  orderItems: OrderItem[];
  shippingAddress: {
    name: string;
    phone: string;
    province: string;
    district: string;
    ward: string;
    detail: string;
  };
  note: string;
  subTotal: number;
  status: OrderLifecycleStatus;
  shippingStatus?: ShippingLifecycleStatus;
  inventoryDeducted: boolean;
  statusHistory: Array<{
    status: string;
    updatedAt: string;
    updatedBy?: string;
    note?: string;
  }>;
  payment: {
    method: "COD" | "VNPAY";
    paymentStatus: PaymentLifecycleStatus;
    transactionId?: string;
    paidAt?: string;
  };
  paymentHistory: Array<{
    status: string;
    transactionId?: string;
    amount?: number;
    method?: string;
    updatedAt: string;
    responseData?: Record<string, unknown>;
  }>;
  coupon?: {
    id: string;
    code: string;
    type: "percent" | "fixed";
    value: number;
    maxDiscount?: number;
  };
  couponDetail?: {
    code: string;
    type: "percent" | "fixed";
    value: number;
    maxDiscount?: number;
  };
  shippingFee: number;
  discount: number;
  totalAfterDiscountAndShipping: number;
  cancelRequestId?: string;
  hasCancelRequest: boolean;
  hasReturnRequest: boolean;
  returnRequestId?: string;
  cancelReason: string;
  cancelledAt?: string;
  deliveredAt?: string;
  confirmedAt?: string;
  shippingAt?: string;
  assignedAt?: string;
  pickedUpAt?: string;
  pickupProofUrl?: string;
  deliveryProofUrl?: string;
  deliveryFailedAt?: string;
  deliveryFailReason?: string;
  shipper?: {
    id: string;
    name: string;
    phone?: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}
