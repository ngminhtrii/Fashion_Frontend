import { normalizeOrderStatus } from "../constants/order-status";
import type { OrderItem } from "../models/order/order-item.model";
import type {
  OrderLifecycleStatus,
  PaymentLifecycleStatus,
  ShippingLifecycleStatus,
} from "../models/order/order-lifecycle.model";
import type { Order } from "../models/order/order.model";

const PAYMENT_STATUSES: PaymentLifecycleStatus[] = [
  "pending",
  "unpaid",
  "paid",
  "failed",
  "refunded",
  "partial_refund",
];

const SHIPPING_STATUSES: ShippingLifecycleStatus[] = [
  "pending",
  "packing",
  "shipping",
  "delivered",
  "delivery_failed",
  "returned",
];

function parseShippingStatus(
  value: unknown,
): ShippingLifecycleStatus | undefined {
  if (value == null || value === "") return undefined;
  const s = String(value).toLowerCase();
  return SHIPPING_STATUSES.includes(s as ShippingLifecycleStatus)
    ? (s as ShippingLifecycleStatus)
    : undefined;
}

function toNum(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function parseOrderStatus(value: unknown): OrderLifecycleStatus {
  return normalizeOrderStatus(value) as OrderLifecycleStatus;
}

function parsePaymentStatus(value: unknown): PaymentLifecycleStatus {
  const s = String(value ?? "pending").toLowerCase();
  return PAYMENT_STATUSES.includes(s as PaymentLifecycleStatus)
    ? (s as PaymentLifecycleStatus)
    : "pending";
}

function normalizeListOrderItem(raw: Record<string, unknown>): OrderItem {
  const id = String(raw.id ?? raw._id ?? "");
  const variant = (raw.variant as Record<string, unknown>) ?? {};
  const color = (variant.color as Record<string, unknown>) ?? {};
  const product = (variant.product as Record<string, unknown>) ?? {};
  const size = (raw.size as Record<string, unknown>) ?? {};
  const linePrice = toNum(raw.price ?? variant.price);

  return {
    id,
    _id: raw._id != null ? String(raw._id) : undefined,
    productName: String(raw.productName ?? ""),
    quantity: toNum(raw.quantity),
    price: linePrice,
    image: String(raw.image ?? ""),
    variant: {
      id: String(variant.id ?? ""),
      color: {
        id: String(color.id ?? ""),
        name: String(color.name ?? ""),
        code: color.code != null ? String(color.code) : "",
        type: color.type != null ? String(color.type) : undefined,
      },
      product: {
        id: String(product.id ?? ""),
        name: String(product.name ?? ""),
        slug: String(product.slug ?? ""),
        images: [],
      },
      price: toNum(variant.price ?? raw.price),
    },
    size: {
      id: String(size.id ?? ""),
      value: String(size.value ?? "N/A"),
      description:
        size.description != null ? String(size.description) : undefined,
    },
  };
}

/**
 * Chuẩn hóa một phần tử trong `data[]` của API danh sách đơn (flat shipping, `items`, số dạng string).
 */
export function normalizeOrderListApiRow(raw: unknown): Order {
  const r = raw as Record<string, unknown>;
  const id = String(r.id ?? r._id ?? "");
  const nestedAddr = r.shippingAddress as Record<string, unknown> | undefined;

  const shippingAddress = {
    name: String(r.shippingName ?? nestedAddr?.name ?? ""),
    phone: String(r.shippingPhone ?? nestedAddr?.phone ?? ""),
    province: String(r.shippingProvince ?? nestedAddr?.province ?? ""),
    district: String(r.shippingDistrict ?? nestedAddr?.district ?? ""),
    ward: String(r.shippingWard ?? nestedAddr?.ward ?? ""),
    detail: String(r.shippingDetail ?? nestedAddr?.detail ?? ""),
  };

  const paymentObj = r.payment as Record<string, unknown> | undefined;
  const methodRaw = String(
    paymentObj?.method ?? r.paymentMethod ?? "COD",
  ).toUpperCase();
  const method: "COD" | "VNPAY" = methodRaw === "VNPAY" ? "VNPAY" : "COD";

  const paymentStatus = parsePaymentStatus(
    paymentObj?.paymentStatus ?? r.paymentStatus,
  );

  const itemsRaw = Array.isArray(r.items)
    ? r.items
    : Array.isArray(r.orderItems)
      ? r.orderItems
      : [];
  const orderItems = itemsRaw.map((it) =>
    normalizeListOrderItem(it as Record<string, unknown>),
  );

  const userRaw = r.user as Record<string, unknown> | undefined;
  const user: Order["user"] = {
    id: String(userRaw?.id ?? r.userId ?? ""),
    name: String(userRaw?.name ?? ""),
    email: String(userRaw?.email ?? ""),
  };

  const status = parseOrderStatus(r.status ?? r.orderStatus);

  const couponCode = r.couponCode;
  let couponDetail: Order["couponDetail"] | undefined;
  if (couponCode != null && String(couponCode) !== "") {
    const ctype = String(r.couponType ?? "fixed");
    couponDetail = {
      code: String(couponCode),
      type: ctype === "percent" ? "percent" : "fixed",
      value: toNum(r.couponValue),
      maxDiscount:
        r.couponMaxDiscount != null
          ? toNum(r.couponMaxDiscount)
          : undefined,
    };
  }

  const paidAtTop = r.paidAt != null ? String(r.paidAt) : undefined;
  const paidAtNested =
    paymentObj?.paidAt != null ? String(paymentObj.paidAt) : undefined;

  return {
    id,
    _id: r._id != null ? String(r._id) : id,
    code: String(r.code ?? ""),
    user,
    orderItems,
    shippingAddress,
    note: String(r.note ?? ""),
    subTotal: toNum(r.subTotal),
    status,
    shippingStatus: parseShippingStatus(r.shippingStatus),
    inventoryDeducted: Boolean(r.inventoryDeducted),
    statusHistory: Array.isArray(r.statusHistory)
      ? (r.statusHistory as Order["statusHistory"])
      : [],
    payment: {
      method,
      paymentStatus,
      transactionId:
        paymentObj?.transactionId != null
          ? String(paymentObj.transactionId)
          : r.paymentTransactionId != null
            ? String(r.paymentTransactionId)
            : undefined,
      paidAt: paidAtNested ?? paidAtTop,
    },
    paymentHistory: Array.isArray(r.paymentHistory)
      ? (r.paymentHistory as Order["paymentHistory"])
      : [],
    couponDetail,
    shippingFee: toNum(r.shippingFee),
    discount: toNum(r.discount),
    totalAfterDiscountAndShipping: toNum(r.totalAfterDiscountAndShipping),
    hasCancelRequest: Boolean(r.hasCancelRequest),
    hasReturnRequest: Boolean(r.hasReturnRequest),
    cancelReason:
      r.cancelReason != null && String(r.cancelReason) !== ""
        ? String(r.cancelReason)
        : "",
    cancelledAt: r.cancelledAt != null ? String(r.cancelledAt) : undefined,
    deliveredAt: r.deliveredAt != null ? String(r.deliveredAt) : undefined,
    confirmedAt: r.confirmedAt != null ? String(r.confirmedAt) : undefined,
    shippingAt: r.shippingAt != null ? String(r.shippingAt) : undefined,
    assignedAt: r.assignedAt != null ? String(r.assignedAt) : undefined,
    pickedUpAt: r.pickedUpAt != null ? String(r.pickedUpAt) : undefined,
    pickupProofUrl:
      r.pickupProofUrl != null ? String(r.pickupProofUrl) : undefined,
    deliveryProofUrl:
      r.deliveryProofUrl != null ? String(r.deliveryProofUrl) : undefined,
    deliveryFailedAt:
      r.deliveryFailedAt != null ? String(r.deliveryFailedAt) : undefined,
    deliveryFailReason:
      r.deliveryFailReason != null ? String(r.deliveryFailReason) : undefined,
    shipper: (() => {
      const s = r.shipper as Record<string, unknown> | null | undefined;
      if (!s || typeof s !== "object") return null;
      return {
        id: String(s.id ?? ""),
        name: String(s.name ?? ""),
        phone: s.phone != null ? String(s.phone) : null,
      };
    })(),
    createdAt: String(r.createdAt ?? ""),
    updatedAt: String(r.updatedAt ?? ""),
    cancelRequestId:
      r.cancelRequestId != null ? String(r.cancelRequestId) : undefined,
    returnRequestId:
      r.returnRequestId != null
        ? String(r.returnRequestId)
        : (r.returnRequest as { id?: string } | undefined)?.id != null
          ? String((r.returnRequest as { id: string }).id)
          : undefined,
  };
}

/** Lọc đơn theo tab quản lý đơn (`pending`, `confirmed,preparing`, `all`, …). */
export function filterOrdersByStatusTab(
  orders: Order[],
  tab: string,
): Order[] {
  if (!tab || tab === "all") return orders;
  const statuses = new Set(
    tab
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
  return orders.filter((o) => statuses.has(o.status));
}

export function computeOrderListStatsFromOrders(orders: Order[]): {
  pending: number;
  confirmed: number;
  shipping: number;
  delivered: number;
  failed: number;
  cancelled: number;
  total: number;
} {
  const confirmedGroup = new Set(["confirmed", "preparing"]);
  const shippingGroup = new Set([
    "awaiting_shipper",
    "picked_up",
    "delivering",
  ]);
  const failedGroup = new Set([
    "delivery_failed",
    "awaiting_retry",
    "awaiting_return",
  ]);
  const cancelledGroup = new Set(["cancelled", "refunded"]);
  return {
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => confirmedGroup.has(o.status)).length,
    shipping: orders.filter((o) => shippingGroup.has(o.status)).length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    failed: orders.filter((o) => failedGroup.has(o.status)).length,
    cancelled: orders.filter((o) => cancelledGroup.has(o.status)).length,
    total: orders.length,
  };
}
