import { axiosInstanceAuth, axiosInstance } from "../utils/axiosIntance";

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

export interface OrderItem {
  _id: string;
  variant: {
    _id: string;
    color: {
      _id: string;
      name: string;
      code: string;
      type?: string;
    };
    product: {
      _id: string;
      name: string;
      slug: string;
      images: Array<{
        url: string;
        public_id: string;
        isMain: boolean;
        displayOrder: number;
      }>;
    };
    price: number;
  };
  size: {
    _id: string;
    value: number;
    description?: string;
  };
  productName: string;
  quantity: number;
  price: number;
  image: string;
}

export interface Order {
  _id: string;
  code: string;
  user: {
    _id: string;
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
  /** Carrier / warehouse state (distinct from `status`). */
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
    _id: string;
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
  cancelReason: string;
  cancelledAt?: string;
  deliveredAt?: string;
  confirmedAt?: string;
  shippingAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  addressId: string;
  paymentMethod: "cod" | "vnpay";
  note?: string;
  couponCode?: string;
}

export interface OrderQuery {
  page?: number;
  limit?: number;
  status?: OrderLifecycleStatus;
  search?: string;
  sort?: string;
  paymentStatus?: PaymentLifecycleStatus | "not_paid";
  shippingStatus?: ShippingLifecycleStatus;
}

export interface CancelOrderData {
  reason: string;
  description?: string;
}

export interface OrdersResponse {
  success: boolean;
  message: string;
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  stats: {
    pending: number;
    confirmed: number;
    processing: number;
    shipping: number;
    completed: number;
    cancelled: number;
    total: number;
  };
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: {
    order?: Order;
    paymentUrl?: string;
  };
}

export interface OrderDetailResponse {
  success: boolean;
  message: string;
  data: Order;
}

export interface VnpayCallbackParams {
  vnp_TmnCode: string;
  vnp_Amount: string;
  vnp_BankCode: string;
  vnp_BankTranNo?: string;
  vnp_CardType: string;
  vnp_PayDate: string;
  vnp_OrderInfo: string;
  vnp_TransactionNo: string;
  vnp_ResponseCode: string;
  vnp_TransactionStatus: string;
  vnp_TxnRef: string;
  vnp_SecureHashType: string;
  vnp_SecureHash: string;
  orderId?: string;
  orderCode?: string;
  message?: string;
  status?: string;
}

export interface CancelRequest {
  _id: string;
  order: {
    _id: string;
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

export interface CancelRequestsResponse {
  success: boolean;
  message: string;
  data: {
    cancelRequests: CancelRequest[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

export interface CancelOrderResponse {
  success: boolean;
  message: string;
  data: {
    message: string;
    cancelRequest?: CancelRequest;
  };
}

export interface ProcessCancelRequestResponse {
  success: boolean;
  message: string;
  data: {
    cancelRequest: CancelRequest;
    order?: Order;
  };
}

export interface VnpayResponse {
  success: boolean;
  message: string;
  data: {
    url?: string;
    orderId?: string;
    orderCode?: string;
    transactionId?: string;
    status?: string;
    amount?: number;
    paymentStatus?: string;
    orderStatus?: string;
    [key: string]: unknown;
  };
}

export interface OrdersListApiBody {
  success: boolean;
  message: string;
  data: unknown[];
  pagination: OrdersResponse["pagination"];
  stats?: OrdersResponse["stats"];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

const ORDER_STATUSES = new Set<string>([
  "pending",
  "confirmed",
  "processing",
  "shipping",
  "completed",
  "cancelled",
  "refunded",
]);

function parseOrderStatus(v: unknown): Order["status"] {
  const raw = String(v ?? "");
  const normalized = raw === "delivered" ? "completed" : raw;
  if (ORDER_STATUSES.has(normalized)) {
    return normalized as Order["status"];
  }
  return "pending";
}

const PAYMENT_STATUSES = new Set<string>([
  "pending",
  "unpaid",
  "paid",
  "failed",
  "refunded",
  "partial_refund",
]);

function parsePaymentStatus(v: unknown): PaymentLifecycleStatus {
  const s = String(v ?? "").toLowerCase();
  return PAYMENT_STATUSES.has(s) ? (s as PaymentLifecycleStatus) : "pending";
}

const SHIPPING_STATUSES = new Set<string>([
  "pending",
  "packing",
  "shipping",
  "delivered",
  "delivery_failed",
  "returned",
]);

function parseShippingStatus(v: unknown): ShippingLifecycleStatus | undefined {
  const s = String(v ?? "").toLowerCase();
  if (!s || !SHIPPING_STATUSES.has(s)) return undefined;
  return s as ShippingLifecycleStatus;
}

type VariantImage = OrderItem["variant"]["product"]["images"][number];

function parseVariantImage(img: unknown): VariantImage {
  if (!isRecord(img)) {
    return { url: "", public_id: "", isMain: false, displayOrder: 0 };
  }
  return {
    url: String(img.url ?? ""),
    public_id: String(img.public_id ?? img.publicId ?? ""),
    isMain: Boolean(img.isMain ?? img.is_main),
    displayOrder: Number(img.displayOrder ?? img.display_order ?? 0),
  };
}

function parseCouponField(raw: unknown): Order["coupon"] | undefined {
  if (!isRecord(raw)) return undefined;
  const id = String(raw._id ?? raw.id ?? "");
  const code = String(raw.code ?? "");
  if (!code && !id) return undefined;
  const type: "percent" | "fixed" = raw.type === "fixed" ? "fixed" : "percent";
  return {
    _id: id || code,
    code: code || id,
    type,
    value: Number(raw.value ?? 0),
    maxDiscount: raw.maxDiscount != null ? Number(raw.maxDiscount) : undefined,
  };
}

function mapApiOrderItem(item: unknown, idx: number): OrderItem {
  const row = isRecord(item) ? item : {};
  const lineId = String(row.id ?? row._id ?? `line-${idx}`);
  const price = Number(row.price ?? 0);
  const v = row.variant;
  const s = row.size;
  if (isRecord(v) && isRecord(s)) {
    const color = isRecord(v.color) ? v.color : {};
    const product = isRecord(v.product) ? v.product : {};
    const imagesRaw = product.images;
    const images: VariantImage[] = Array.isArray(imagesRaw)
      ? imagesRaw.map(parseVariantImage)
      : [];
    const colorType = color.type;
    return {
      _id: lineId,
      productName: String(row.productName ?? ""),
      quantity: Number(row.quantity ?? 0),
      price,
      image: String(row.image ?? ""),
      size: {
        _id: String(s.id ?? s._id ?? ""),
        value: Number(s.value ?? 0),
        description: s.description != null ? String(s.description) : undefined,
      },
      variant: {
        _id: String(v.id ?? v._id ?? ""),
        color: {
          _id: String(color.id ?? color._id ?? ""),
          name: String(color.name ?? ""),
          code: String(color.code ?? ""),
          ...(colorType != null ? { type: String(colorType) } : {}),
        },
        product: {
          _id: String(product.id ?? product._id ?? ""),
          name: String(product.name ?? ""),
          slug: String(product.slug ?? ""),
          images,
        },
        price: Number(v.price ?? price),
      },
    };
  }
  const sLoose = isRecord(row.size) ? row.size : {};
  return {
    _id: lineId,
    productName: String(row.productName ?? ""),
    quantity: Number(row.quantity ?? 0),
    price,
    image: String(row.image ?? ""),
    size: {
      _id: String(row.sizeId ?? sLoose.id ?? sLoose._id ?? ""),
      value: Number(sLoose.value ?? 0),
      description:
        sLoose.description != null ? String(sLoose.description) : undefined,
    },
    variant: {
      _id: String(row.variantId ?? ""),
      color: { _id: "", name: "", code: "" },
      product: { _id: "", name: "", slug: "", images: [] },
      price,
    },
  };
}

export function normalizeOrderFromApi(raw: unknown): Order {
  const r = isRecord(raw) ? raw : {};
  const id = String(r.id ?? r._id ?? "");
  const itemsSrc: unknown[] = Array.isArray(r.items)
    ? r.items
    : Array.isArray(r.orderItems)
      ? r.orderItems
      : [];

  const shippingAddress = isRecord(r.shippingAddress)
    ? {
        name: String(r.shippingAddress.name ?? ""),
        phone: String(r.shippingAddress.phone ?? ""),
        province: String(r.shippingAddress.province ?? ""),
        district: String(r.shippingAddress.district ?? ""),
        ward: String(r.shippingAddress.ward ?? ""),
        detail: String(r.shippingAddress.detail ?? ""),
      }
    : {
        name: String(r.shippingName ?? ""),
        phone: String(r.shippingPhone ?? ""),
        province: String(r.shippingProvince ?? ""),
        district: String(r.shippingDistrict ?? ""),
        ward: String(r.shippingWard ?? ""),
        detail: String(r.shippingDetail ?? ""),
      };

  const pay = isRecord(r.payment) ? r.payment : {};
  const methodRaw = String(
    pay.method ?? r.paymentMethod ?? "cod",
  ).toLowerCase();
  const method: "COD" | "VNPAY" = methodRaw === "vnpay" ? "VNPAY" : "COD";
  const psRaw = String(
    pay.paymentStatus ?? r.paymentStatus ?? "pending",
  ).toLowerCase();
  const paymentStatus = parsePaymentStatus(psRaw);

  const paidAtVal = pay.paidAt ?? r.paidAt;
  const payment = {
    method,
    paymentStatus,
    transactionId:
      pay.transactionId != null
        ? String(pay.transactionId)
        : r.paymentTransactionId != null
          ? String(r.paymentTransactionId)
          : undefined,
    paidAt:
      paidAtVal instanceof Date
        ? paidAtVal.toISOString()
        : paidAtVal != null
          ? String(paidAtVal)
          : undefined,
  };

  const rawUser = r.user;
  let user: Order["user"];
  if (isRecord(rawUser)) {
    const av = rawUser.avatar;
    let avatar: Order["user"]["avatar"];
    if (isRecord(av)) {
      avatar = {
        url: String(av.url ?? ""),
        public_id: String(av.public_id ?? av.publicId ?? ""),
      };
    } else if (rawUser.avatarUrl != null) {
      avatar = {
        url: String(rawUser.avatarUrl),
        public_id: String(rawUser.avatarPublicId ?? ""),
      };
    }
    user = {
      _id: String(rawUser.id ?? rawUser._id ?? ""),
      name: String(rawUser.name ?? ""),
      email: String(rawUser.email ?? ""),
      ...(avatar ? { avatar } : {}),
    };
  } else {
    user = { _id: "", name: "", email: "" };
  }

  const couponDetail: Order["couponDetail"] | undefined = isRecord(
    r.couponDetail,
  )
    ? {
        code: String(r.couponDetail.code ?? ""),
        type:
          r.couponDetail.type === "fixed"
            ? ("fixed" as const)
            : ("percent" as const),
        value: Number(r.couponDetail.value ?? 0),
        maxDiscount:
          r.couponDetail.maxDiscount != null
            ? Number(r.couponDetail.maxDiscount)
            : undefined,
      }
    : r.couponCode != null
      ? {
          code: String(r.couponCode),
          type:
            r.couponType === "fixed"
              ? ("fixed" as const)
              : ("percent" as const),
          value: Number(r.couponValue ?? 0),
          maxDiscount:
            r.couponMaxDiscount != null
              ? Number(r.couponMaxDiscount)
              : undefined,
        }
      : undefined;

  const statusHistory: Order["statusHistory"] = Array.isArray(r.statusHistory)
    ? r.statusHistory.filter(isRecord).map((h) => ({
        status: String(h.status ?? ""),
        updatedAt: String(h.updatedAt ?? ""),
        updatedBy:
          h.updatedById != null
            ? String(h.updatedById)
            : h.updatedBy != null
              ? String(h.updatedBy)
              : undefined,
        note: h.note != null ? String(h.note) : undefined,
      }))
    : [];

  const paymentHistory: Order["paymentHistory"] = Array.isArray(
    r.paymentHistory,
  )
    ? r.paymentHistory.filter(isRecord).map((entry) => ({
        status: String(entry.status ?? ""),
        transactionId:
          entry.transactionId != null ? String(entry.transactionId) : undefined,
        amount: entry.amount != null ? Number(entry.amount) : undefined,
        method: entry.method != null ? String(entry.method) : undefined,
        updatedAt: String(entry.updatedAt ?? ""),
        responseData: isRecord(entry.responseData)
          ? (entry.responseData as Record<string, unknown>)
          : undefined,
      }))
    : [];

  return {
    _id: id,
    code: String(r.code ?? ""),
    user,
    orderItems: itemsSrc.map(mapApiOrderItem),
    shippingAddress,
    note: String(r.note ?? ""),
    subTotal: Number(r.subTotal ?? 0),
    status: parseOrderStatus(r.orderStatus ?? r.status),
    shippingStatus: parseShippingStatus(r.shippingStatus),
    inventoryDeducted: Boolean(r.inventoryDeducted),
    statusHistory,
    payment,
    paymentHistory,
    coupon: parseCouponField(r.coupon),
    couponDetail,
    shippingFee: Number(r.shippingFee ?? 0),
    discount: Number(r.discount ?? 0),
    totalAfterDiscountAndShipping: Number(r.totalAfterDiscountAndShipping ?? 0),
    cancelRequestId:
      r.cancelRequestId != null ? String(r.cancelRequestId) : undefined,
    hasCancelRequest: Boolean(r.hasCancelRequest),
    cancelReason: String(r.cancelReason ?? ""),
    cancelledAt:
      r.cancelledAt != null
        ? r.cancelledAt instanceof Date
          ? r.cancelledAt.toISOString()
          : String(r.cancelledAt)
        : undefined,
    deliveredAt:
      r.deliveredAt != null
        ? r.deliveredAt instanceof Date
          ? r.deliveredAt.toISOString()
          : String(r.deliveredAt)
        : undefined,
    confirmedAt:
      r.confirmedAt != null
        ? r.confirmedAt instanceof Date
          ? r.confirmedAt.toISOString()
          : String(r.confirmedAt)
        : undefined,
    shippingAt:
      r.shippingAt != null
        ? r.shippingAt instanceof Date
          ? r.shippingAt.toISOString()
          : String(r.shippingAt)
        : undefined,
    createdAt: String(r.createdAt ?? ""),
    updatedAt: String(r.updatedAt ?? ""),
  };
}

export function computeOrderStatsFromPage(
  orders: Order[],
  pagination?: { total: number },
): OrdersResponse["stats"] {
  return {
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    processing: orders.filter((o) => o.status === "processing").length,
    shipping: orders.filter((o) => o.status === "shipping").length,
    completed: orders.filter((o) => o.status === "completed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
    total: pagination?.total ?? orders.length,
  };
}

export function extractOrdersListFromResponseBody(body: unknown): unknown[] {
  if (!body || typeof body !== "object") return [];
  const b = body as Record<string, unknown>;
  if (Array.isArray(b.data)) return b.data;
  if (Array.isArray(b.orders)) return b.orders;
  return [];
}

export function extractPaginationFromOrdersListBody(
  body: unknown,
): OrdersResponse["pagination"] | undefined {
  if (!body || typeof body !== "object") return undefined;
  const p = (body as Record<string, unknown>).pagination;
  return p && typeof p === "object"
    ? (p as OrdersResponse["pagination"])
    : undefined;
}

export function normalizeCancelRequestFromApi(raw: unknown): CancelRequest {
  const r = raw as Record<string, unknown>;
  const id = String(r?.id ?? r?._id ?? "");
  const orderRaw = (r?.order ?? {}) as Record<string, unknown>;
  const orderUser = (orderRaw?.user ?? {}) as Record<string, unknown>;
  const methodRaw = String(
    orderRaw?.paymentMethod ??
      (orderRaw?.payment as Record<string, unknown>)?.method ??
      "cod",
  ).toLowerCase();
  const method: "COD" | "VNPAY" = methodRaw === "vnpay" ? "VNPAY" : "COD";
  const psRaw = String(
    orderRaw?.paymentStatus ??
      (orderRaw?.payment as Record<string, unknown>)?.paymentStatus ??
      "pending",
  ).toLowerCase();
  const paymentStatus = parsePaymentStatus(psRaw);
  const userRaw = (r?.user ?? {}) as Record<string, unknown>;
  const avatarUrl = userRaw?.avatarUrl as string | undefined;
  return {
    _id: id,
    order: {
      _id: String(orderRaw?.id ?? orderRaw?._id ?? ""),
      code: String(orderRaw?.code ?? ""),
      status: parseOrderStatus(orderRaw?.status),
      totalAfterDiscountAndShipping: Number(
        orderRaw?.totalAfterDiscountAndShipping ?? 0,
      ),
      user: {
        name: String(orderUser?.name ?? ""),
        email: String(orderUser?.email ?? ""),
      },
      payment: { method, paymentStatus },
      createdAt: String(orderRaw?.createdAt ?? ""),
    },
    user: {
      name: String(userRaw?.name ?? ""),
      email: String(userRaw?.email ?? ""),
      phone: String(userRaw?.phone ?? ""),
      ...(avatarUrl ? { avatar: { url: avatarUrl } } : {}),
    },
    reason: String(r?.reason ?? ""),
    status: r?.status as CancelRequest["status"],
    adminResponse:
      r?.adminResponse != null ? String(r.adminResponse) : undefined,
    createdAt: String(r?.createdAt ?? ""),
    updatedAt: String(r?.updatedAt ?? ""),
    resolvedAt: r?.resolvedAt != null ? String(r.resolvedAt) : undefined,
  };
}

export const userOrderService = {
  getOrders: (
    params: OrderQuery = {},
  ): Promise<{ data: OrdersListApiBody | OrdersResponse }> =>
    axiosInstanceAuth.get("/api/v1/orders", { params }),

  createOrder: (
    data: CreateOrderData,
  ): Promise<{ data: CreateOrderResponse }> =>
    axiosInstanceAuth.post("/api/v1/orders", data),

  getOrderById: (orderId: string): Promise<{ data: OrderDetailResponse }> =>
    axiosInstanceAuth.get(`/api/v1/orders/${orderId}`),
  cancelOrder: (
    orderId: string,
    data: CancelOrderData,
  ): Promise<{ data: CancelOrderResponse }> =>
    axiosInstanceAuth.post(`/api/v1/orders/${orderId}/cancel`, data),

  getUserCancelRequests: (params?: {
    page?: number;
    limit?: number;
    status?: "pending" | "approved" | "rejected";
  }): Promise<{ data: CancelRequestsResponse }> =>
    axiosInstanceAuth.get("/api/v1/orders/user-cancel-requests", { params }),

  repayOrder: (orderId: string): Promise<{ data: CreateOrderResponse }> =>
    axiosInstanceAuth.post(`/api/v1/orders/${orderId}/repay`),
};

export const adminOrderService = {
  getAllOrders: async (
    params: OrderQuery = {},
  ): Promise<{ data: OrdersResponse }> => {
    const { data: body } = await axiosInstanceAuth.get("/api/v1/orders", {
      params: {
        page: params.page,
        limit: params.limit,
        status: params.status,
        search: params.search,
        paymentStatus: params.paymentStatus,
        shippingStatus: params.shippingStatus,
        sort: params.sort,
      },
    });
    const rawList = extractOrdersListFromResponseBody(body);
    const orders = rawList.map(normalizeOrderFromApi);
    const pagination = extractPaginationFromOrdersListBody(body) ?? {
      page: params.page || 1,
      limit: params.limit || 10,
      total: orders.length,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    };
    const stats = computeOrderStatsFromPage(orders, {
      total: pagination.total,
    });
    const b = body as Record<string, unknown>;
    return {
      data: {
        success: Boolean(b.success),
        message: String(b.message ?? ""),
        orders,
        pagination,
        stats,
      },
    };
  },

  getOrderDetail: async (
    orderId: string,
  ): Promise<{ data: OrderDetailResponse }> => {
    const { data: body } = await axiosInstanceAuth.get(
      `/api/v1/orders/${orderId}`,
    );
    const b = body as OrderDetailResponse & { success?: boolean };
    return {
      data: {
        success: Boolean(b.success),
        message: String(b.message ?? ""),
        data: normalizeOrderFromApi(b.data),
      },
    };
  },

  updateOrderStatus: (
    orderId: string,
    data: {
      status: "confirmed" | "shipping" | "delivered";
      note?: string;
    },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(`/api/v1/orders/${orderId}/status`, data),

  confirmOrder: (
    orderId: string,
    data?: { note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(`/api/v1/orders/${orderId}/confirm`, data ?? {}),

  updateShippingStatus: (
    orderId: string,
    data: { status: string; note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(
      `/api/v1/orders/${orderId}/shipping-status`,
      data,
    ),

  markDelivered: (
    orderId: string,
    data?: { note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(
      `/api/v1/orders/${orderId}/mark-delivered`,
      data ?? {},
    ),

  markDeliveryFailed: (
    orderId: string,
    data?: { note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.patch(
      `/api/v1/orders/${orderId}/mark-delivery-failed`,
      data ?? {},
    ),

  refundOrder: (
    orderId: string,
    data: { partial?: boolean; note?: string },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.post(`/api/v1/orders/${orderId}/refund`, data),

  getCancelRequests: async (params?: {
    page?: number;
    limit?: number;
    status?: "pending" | "approved" | "rejected";
  }): Promise<{ data: CancelRequestsResponse }> => {
    const { data: body } = await axiosInstanceAuth.get(
      "/api/v1/orders/cancel-requests",
      { params },
    );
    const b = body as {
      success?: boolean;
      message?: string;
      data?: unknown[];
      pagination?: CancelRequestsResponse["data"]["pagination"];
    };
    const rawList = Array.isArray(b.data) ? b.data : [];
    const cancelRequests = rawList.map(normalizeCancelRequestFromApi);
    return {
      data: {
        success: Boolean(b.success),
        message: String(b.message ?? ""),
        data: {
          cancelRequests,
          pagination: b.pagination ?? {
            page: params?.page || 1,
            limit: params?.limit || 10,
            total: cancelRequests.length,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          },
        },
      },
    };
  },

  processCancelRequest: (
    requestId: string,
    data: {
      status: "approved" | "rejected";
      adminResponse?: string;
    },
  ): Promise<{ data: { success: boolean; message: string; data: unknown } }> =>
    axiosInstanceAuth.post(
      `/api/v1/orders/cancel-requests/${requestId}/process`,
      data,
    ),
};

export const paymentService = {
  vnpayCallback: (
    params: VnpayCallbackParams,
  ): Promise<{ data: VnpayResponse }> =>
    axiosInstance.get("/api/v1/orders/vnpay/callback", { params }),

  vnpayIpn: (data: VnpayCallbackParams): Promise<{ data: VnpayResponse }> =>
    axiosInstance.post("/api/v1/orders/vnpay/ipn", data),

  testVnpayCallback: (): Promise<{ data: VnpayResponse }> =>
    axiosInstance.get("/api/v1/orders/vnpay/test-callback"),
};

export const orderApi = {
  getOrders: userOrderService.getOrders,
  createOrder: userOrderService.createOrder,
  getOrderById: userOrderService.getOrderById,
  cancelOrder: userOrderService.cancelOrder,
  getUserCancelRequests: userOrderService.getUserCancelRequests,
  repayOrder: userOrderService.repayOrder,

  adminGetOrders: adminOrderService.getAllOrders,
  adminGetOrderById: adminOrderService.getOrderDetail,
  adminUpdateOrderStatus: adminOrderService.updateOrderStatus,
  adminConfirmOrder: adminOrderService.confirmOrder,
  adminUpdateShippingStatus: adminOrderService.updateShippingStatus,
  adminMarkDelivered: adminOrderService.markDelivered,
  adminMarkDeliveryFailed: adminOrderService.markDeliveryFailed,
  adminRefundOrder: adminOrderService.refundOrder,
  adminGetCancelRequests: adminOrderService.getCancelRequests,
  adminProcessCancelRequest: adminOrderService.processCancelRequest,

  vnpayCallback: paymentService.vnpayCallback,
  vnpayIpn: paymentService.vnpayIpn,
  testVnpayCallback: paymentService.testVnpayCallback,
};

export default userOrderService;
