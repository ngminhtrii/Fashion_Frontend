import {
  ORDER_STATUS,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  type OrderStatus,
} from "../../constants/order-status";
import type { Order } from "../../models/order/order.model";

export type ShipperDeliveryStatus =
  | typeof ORDER_STATUS.AWAITING_SHIPPER
  | typeof ORDER_STATUS.PICKED_UP
  | typeof ORDER_STATUS.DELIVERING
  | typeof ORDER_STATUS.DELIVERED
  | typeof ORDER_STATUS.DELIVERY_FAILED
  | typeof ORDER_STATUS.AWAITING_RETRY
  | typeof ORDER_STATUS.AWAITING_RETURN;

export const SHIPPER_STATUS_LABEL: Record<string, string> = {
  ...ORDER_STATUS_LABEL,
};

export const SHIPPER_STATUS_STYLE: Record<string, string> = {
  ...ORDER_STATUS_STYLE,
};

export type ShipperDeliveryOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  assignedAt: string;
  customerName: string;
  customerPhone: string;
  address: string;
  district: string;
  ward: string;
  province: string;
  itemCount: number;
  codAmount: number;
  note?: string;
  pickupProofUrl?: string;
  deliveryProofUrl?: string;
  deliveryFailReason?: string;
  shipperName?: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    image?: string;
  }>;
};

export function mapOrderToShipperDelivery(order: Order): ShipperDeliveryOrder {
  const ship = order.shippingAddress;
  const isCod =
    order.payment.method === "COD" && order.payment.paymentStatus !== "paid";
  return {
    id: order._id ?? order.id,
    code: order.code,
    status: order.status,
    assignedAt: order.assignedAt ?? order.updatedAt ?? order.createdAt,
    customerName: ship.name,
    customerPhone: ship.phone,
    address: [ship.detail, ship.ward, ship.district, ship.province]
      .filter(Boolean)
      .join(", "),
    district: ship.district,
    ward: ship.ward,
    province: ship.province,
    itemCount: order.orderItems.reduce((sum, i) => sum + i.quantity, 0),
    codAmount: isCod ? Number(order.totalAfterDiscountAndShipping ?? 0) : 0,
    note: order.note || undefined,
    pickupProofUrl: order.pickupProofUrl,
    deliveryProofUrl: order.deliveryProofUrl,
    deliveryFailReason: order.deliveryFailReason,
    shipperName: order.shipper?.name,
    items: order.orderItems.map((item) => ({
      id: item.id,
      productName: item.productName,
      size: String(item.size?.description ?? item.size?.value ?? ""),
      color: String(item.variant?.color?.name ?? ""),
      quantity: item.quantity,
      image: item.image,
    })),
  };
}

export function getShipperDashboardStats(orders: ShipperDeliveryOrder[]) {
  return {
    awaitingShipper: orders.filter(
      (o) => o.status === ORDER_STATUS.AWAITING_SHIPPER,
    ).length,
    pickedUp: orders.filter((o) => o.status === ORDER_STATUS.PICKED_UP).length,
    delivering: orders.filter((o) => o.status === ORDER_STATUS.DELIVERING)
      .length,
    delivered: orders.filter((o) => o.status === ORDER_STATUS.DELIVERED).length,
    failed: orders.filter((o) => o.status === ORDER_STATUS.DELIVERY_FAILED)
      .length,
    codPending: orders
      .filter(
        (o) =>
          o.status !== ORDER_STATUS.DELIVERED &&
          o.status !== ORDER_STATUS.CANCELLED &&
          o.codAmount > 0,
      )
      .reduce((sum, o) => sum + o.codAmount, 0),
  };
}
