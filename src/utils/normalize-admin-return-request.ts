import type { ReturnRequest } from "../models/order/return-request.model";
import type { PaymentLifecycleStatus } from "../models/order/order-lifecycle.model";
import type { ReturnReasonCategory } from "../constants/return-reason";

type RawReturnRow = Record<string, unknown>;

function paymentMethodLabel(method: unknown): "COD" | "VNPAY" {
  return String(method).toLowerCase() === "vnpay" ? "VNPAY" : "COD";
}

/** Chuẩn hóa yêu cầu trả hàng từ API admin (phẳng hoặc lồng). */
export function normalizeAdminReturnRequest(row: RawReturnRow): ReturnRequest {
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

  const paymentMethod = paymentMethodLabel(
    paymentRaw.method ?? orderRaw.paymentMethod ?? row.orderPaymentMethod,
  );
  const paymentStatus = String(
    paymentRaw.paymentStatus ??
      orderRaw.paymentStatus ??
      row.orderPaymentStatus ??
      "unpaid",
  ) as PaymentLifecycleStatus;

  return {
    id: String(row.id ?? ""),
    reasonCategory: String(
      row.reasonCategory ?? "change_mind",
    ) as ReturnReasonCategory,
    description: String(row.description ?? ""),
    status: String(row.status ?? "pending") as ReturnRequest["status"],
    adminResponse:
      row.adminResponse != null ? String(row.adminResponse) : undefined,
    customerReturnTracking:
      row.customerReturnTracking != null
        ? String(row.customerReturnTracking)
        : undefined,
    createdAt: String(row.createdAt ?? ""),
    updatedAt: String(row.updatedAt ?? ""),
    resolvedAt: row.resolvedAt != null ? String(row.resolvedAt) : undefined,
    order: {
      id: String(orderRaw.id ?? row.orderId ?? ""),
      code: String(orderRaw.code ?? row.orderCode ?? ""),
      status: String(
        orderRaw.status ?? row.orderStatus ?? "pending",
      ) as ReturnRequest["order"]["status"],
      totalAfterDiscountAndShipping: Number(
        orderRaw.totalAfterDiscountAndShipping ?? row.orderTotal ?? 0,
      ),
      createdAt:
        orderRaw.createdAt != null
          ? String(orderRaw.createdAt)
          : row.orderCreatedAt != null
            ? String(row.orderCreatedAt)
            : undefined,
      payment: {
        method: paymentMethod,
        paymentStatus,
      },
    },
    user: {
      name: String(userRaw.name ?? row.userName ?? ""),
      email: String(userRaw.email ?? row.userEmail ?? ""),
      phone:
        userRaw.phone != null
          ? String(userRaw.phone)
          : row.userPhone != null
            ? String(row.userPhone)
            : undefined,
    },
  };
}

export function parseAdminReturnRequestsPayload(data: unknown): ReturnRequest[] {
  if (!data) return [];
  if (Array.isArray(data)) {
    return data.map((row) =>
      normalizeAdminReturnRequest(row as RawReturnRow),
    );
  }
  if (typeof data === "object") {
    const obj = data as { returnRequests?: unknown[] };
    if (Array.isArray(obj.returnRequests)) {
      return obj.returnRequests.map((row) =>
        normalizeAdminReturnRequest(row as RawReturnRow),
      );
    }
  }
  return [];
}