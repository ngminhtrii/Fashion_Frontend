import type { CancelRequest } from "../models/order/cancel-request.model";
import type {
  OrderLifecycleStatus,
  PaymentLifecycleStatus,
} from "../models/order/order-lifecycle.model";

type RawCancelRow = Record<string, unknown>;

function paymentMethodLabel(method: unknown): "COD" | "VNPAY" {
  return String(method).toLowerCase() === "vnpay" ? "VNPAY" : "COD";
}

/** Chuẩn hóa dòng yêu cầu hủy từ API (mảng hoặc object lồng). */
export function normalizeUserCancelRequest(row: RawCancelRow): CancelRequest {
  const orderRaw =
    row.order && typeof row.order === "object"
      ? (row.order as Record<string, unknown>)
      : {};
  const paymentRaw =
    orderRaw.payment && typeof orderRaw.payment === "object"
      ? (orderRaw.payment as Record<string, unknown>)
      : {};
  const userRaw =
    row.user && typeof row.user === "object"
      ? (row.user as Record<string, unknown>)
      : {};
  const orderUserRaw =
    orderRaw.user && typeof orderRaw.user === "object"
      ? (orderRaw.user as Record<string, unknown>)
      : {};

  const method =
    paymentRaw.method != null
      ? paymentMethodLabel(paymentRaw.method)
      : paymentMethodLabel(orderRaw.paymentMethod ?? row.orderPaymentMethod);

  const paymentStatus = String(
    paymentRaw.paymentStatus ??
      orderRaw.paymentStatus ??
      row.orderPaymentStatus ??
      "unpaid",
  ) as PaymentLifecycleStatus;

  return {
    id: String(row.id ?? ""),
    reason: String(row.reason ?? ""),
    status: row.status as CancelRequest["status"],
    adminResponse:
      row.adminResponse != null ? String(row.adminResponse) : undefined,
    createdAt: String(row.createdAt ?? ""),
    updatedAt: String(row.updatedAt ?? ""),
    resolvedAt: row.resolvedAt != null ? String(row.resolvedAt) : undefined,
    order: {
      id: String(orderRaw.id ?? row.orderId ?? ""),
      code: String(orderRaw.code ?? row.orderCode ?? ""),
      status: String(
        orderRaw.status ?? row.orderStatus ?? "pending",
      ) as OrderLifecycleStatus,
      totalAfterDiscountAndShipping: Number(
        orderRaw.totalAfterDiscountAndShipping ?? row.orderTotal ?? 0,
      ),
      createdAt: String(
        orderRaw.createdAt ?? row.orderCreatedAt ?? row.createdAt ?? "",
      ),
      user: {
        name: String(
          orderUserRaw.name ?? userRaw.name ?? row.userName ?? "",
        ),
        email: String(
          orderUserRaw.email ?? userRaw.email ?? row.userEmail ?? "",
        ),
      },
      payment: {
        method,
        paymentStatus,
      },
    },
    user: {
      name: String(userRaw.name ?? orderUserRaw.name ?? row.userName ?? ""),
      email: String(userRaw.email ?? orderUserRaw.email ?? row.userEmail ?? ""),
      phone: String(userRaw.phone ?? row.userPhone ?? ""),
    },
  };
}

export function parseUserCancelRequestsPayload(
  data: unknown,
): CancelRequest[] {
  if (!data) return [];
  if (Array.isArray(data)) {
    return data.map((row) =>
      normalizeUserCancelRequest(row as RawCancelRow),
    );
  }
  if (typeof data === "object") {
    const obj = data as {
      cancelRequests?: unknown[];
    };
    if (Array.isArray(obj.cancelRequests)) {
      return obj.cancelRequests.map((row) =>
        normalizeUserCancelRequest(row as RawCancelRow),
      );
    }
  }
  return [];
}