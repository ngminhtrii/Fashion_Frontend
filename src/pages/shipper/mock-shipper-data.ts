export type ShipperDeliveryStatus =
  | "assigned"
  | "picking_up"
  | "in_transit"
  | "delivered"
  | "failed";

export type ShipperDeliveryOrder = {
  id: string;
  code: string;
  status: ShipperDeliveryStatus;
  assignedAt: string;
  customerName: string;
  customerPhone: string;
  address: string;
  district: string;
  ward: string;
  itemCount: number;
  codAmount: number;
  note?: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    image?: string;
  }>;
};

export const SHIPPER_STATUS_LABEL: Record<ShipperDeliveryStatus, string> = {
  assigned: "Chờ lấy hàng",
  picking_up: "Đang lấy hàng",
  in_transit: "Đang giao",
  delivered: "Đã giao",
  failed: "Giao thất bại",
};

export const SHIPPER_STATUS_STYLE: Record<ShipperDeliveryStatus, string> = {
  assigned: "bg-amber-100 text-amber-800 border-amber-200",
  picking_up: "bg-sky-100 text-sky-800 border-sky-200",
  in_transit: "bg-indigo-100 text-indigo-800 border-indigo-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  failed: "bg-rose-100 text-rose-800 border-rose-200",
};

export const MOCK_SHIPPER_ORDERS: ShipperDeliveryOrder[] = [
  {
    id: "sp-1",
    code: "DH20261016113033",
    status: "assigned",
    assignedAt: "2026-10-16T04:35:00.000Z",
    customerName: "Nguyễn Minh Trí",
    customerPhone: "0816288550",
    address: "Phường Hiệp Phú, Quận 9",
    district: "Thành phố Thủ Đức",
    ward: "Hiệp Phú",
    itemCount: 1,
    codAmount: 530000,
    note: "Gọi trước khi giao",
    items: [
      {
        id: "i1",
        productName: "Áo thun basic",
        size: "M",
        color: "Đen",
        quantity: 1,
      },
    ],
  },
  {
    id: "sp-2",
    code: "DH20261015100211",
    status: "in_transit",
    assignedAt: "2026-10-15T09:10:00.000Z",
    customerName: "Trần Thị Lan",
    customerPhone: "0903123456",
    address: "12 Nguyễn Văn Linh",
    district: "Quận 7",
    ward: "Tân Phú",
    itemCount: 2,
    codAmount: 890000,
    items: [
      {
        id: "i2",
        productName: "Quần jean slim",
        size: "30",
        color: "Xanh đậm",
        quantity: 1,
      },
      {
        id: "i3",
        productName: "Áo sơ mi linen",
        size: "L",
        color: "Trắng",
        quantity: 1,
      },
    ],
  },
  {
    id: "sp-3",
    code: "DH20261014084500",
    status: "picking_up",
    assignedAt: "2026-10-16T02:00:00.000Z",
    customerName: "Lê Hoàng Nam",
    customerPhone: "0938111222",
    address: "45 Cách Mạng Tháng 8",
    district: "Quận 3",
    ward: "Phường 5",
    itemCount: 1,
    codAmount: 0,
    note: "Đã thanh toán online",
    items: [
      {
        id: "i4",
        productName: "Áo khoác gió",
        size: "XL",
        color: "Xám",
        quantity: 1,
      },
    ],
  },
  {
    id: "sp-4",
    code: "DH20261012150000",
    status: "delivered",
    assignedAt: "2026-10-12T08:00:00.000Z",
    customerName: "Phạm Thu Hà",
    customerPhone: "0987654321",
    address: "88 Lê Văn Việt",
    district: "Thành phố Thủ Đức",
    ward: "Hiệp Phú",
    itemCount: 3,
    codAmount: 0,
    items: [
      {
        id: "i5",
        productName: "Váy midi",
        size: "S",
        color: "Be",
        quantity: 1,
      },
      {
        id: "i6",
        productName: "Áo thun crop",
        size: "S",
        color: "Hồng",
        quantity: 2,
      },
    ],
  },
  {
    id: "sp-5",
    code: "DH20261010110000",
    status: "failed",
    assignedAt: "2026-10-10T07:30:00.000Z",
    customerName: "Võ Quốc Bảo",
    customerPhone: "0912345678",
    address: "3 Bis Nguyễn Thị Minh Khai",
    district: "Quận 1",
    ward: "Bến Nghé",
    itemCount: 1,
    codAmount: 420000,
    note: "Khách không nghe máy / không nhận hàng",
    items: [
      {
        id: "i7",
        productName: "Giày sneaker",
        size: "42",
        color: "Trắng",
        quantity: 1,
      },
    ],
  },
];

export function getShipperOrderById(id: string) {
  return MOCK_SHIPPER_ORDERS.find((o) => o.id === id) ?? null;
}

export function getShipperDashboardStats(orders = MOCK_SHIPPER_ORDERS) {
  return {
    assigned: orders.filter((o) => o.status === "assigned").length,
    pickingUp: orders.filter((o) => o.status === "picking_up").length,
    inTransit: orders.filter((o) => o.status === "in_transit").length,
    deliveredToday: orders.filter((o) => o.status === "delivered").length,
    failed: orders.filter((o) => o.status === "failed").length,
    codPending: orders
      .filter((o) => o.status !== "delivered" && o.codAmount > 0)
      .reduce((sum, o) => sum + o.codAmount, 0),
  };
}
