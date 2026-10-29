import React, { useState, useEffect, useCallback, useMemo } from "react";
import { debounce } from "lodash";
import { HiOutlineSearch, HiOutlineX } from "react-icons/hi";
import { adminOrderService } from "../../../repositories/order.repository";
import type { OrderQuery } from "../../../models/request/order-query-request.model";
import type { Order as OrderModel } from "../../../models/order/order.model";
import type { OrdersListApiBody } from "../../../models/response/orders-list-api-body.model";
import type { OrdersResponse } from "../../../models/response/orders-response.model";
import { normalizeOrderListApiRow } from "../../../utils/normalize-order-list-api";
import CancelRequestList from "./CancelRequestList";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";
import {
  ORDER_STATUS,
  ORDER_STATUS_LABEL,
  orderStatusLabel,
  orderStatusStyle,
} from "../../../constants/order-status";

interface Order {
  _id: string;
  orderCode: string;
  customerName: string;
  address: string;
  phone: string;
  price: string;
  paymentStatus: string;
  paymentMethod?: string;
  paymentMethodRaw?: string;
  paymentStatusRaw?: string;
  orderStatus: string;
  orderStatusRaw?: string;
  shipperId?: string;
  shipperName?: string;
  deliveryFailReason?: string;
}

function canAdminConfirmOrder(order: Order): boolean {
  if (order.orderStatusRaw !== "pending") return false;
  const method = (order.paymentMethodRaw ?? order.paymentMethod ?? "")
    .toString()
    .toLowerCase();
  const paymentStatus = (order.paymentStatusRaw ?? "").toLowerCase();
  if (method === "cod") {
    return paymentStatus === "unpaid" || paymentStatus === "pending";
  }
  if (method === "vnpay") {
    return paymentStatus === "paid";
  }
  return false;
}

const STATUS_FILTER_OPTIONS: { label: string; value: string }[] = [
  { label: "Tất cả", value: "" },
  ...Object.values(ORDER_STATUS).map((value) => ({
    label: ORDER_STATUS_LABEL[value],
    value,
  })),
];

const STATUS_LABEL_TO_API: Record<string, OrderQuery["status"] | undefined> = {
  "": undefined,
  ...Object.fromEntries(
    Object.values(ORDER_STATUS).map((value) => [value, value]),
  ),
};

const PAGE_SIZE = 15;

const PAYMENT_LABEL_TO_API: Record<
  string,
  OrderQuery["paymentStatus"] | undefined
> = {
  "": undefined,
  "Đã thanh toán": "paid",
  "Chưa thanh toán": "not_paid",
  "Thanh toán thất bại": "failed",
  "Đã hoàn tiền": "refunded",
};

function paymentStatusLabel(ps: string): string {
  switch (ps.toLowerCase()) {
    case "paid":
      return "Đã thanh toán";
    case "failed":
      return "Thanh toán thất bại";
    case "refunded":
      return "Đã hoàn tiền";
    case "partial_refund":
      return "Hoàn một phần";
    default:
      return "Chưa thanh toán";
  }
}

function mapNormalizedOrderToRow(o: OrderModel): Order {
  const id = o._id ?? o.id;
  const ship = o.shippingAddress;
  const ps = String(o.payment.paymentStatus ?? "").toLowerCase();
  const status = o.status;

  return {
    _id: id,
    orderCode: o.code || id,
    customerName: o.user?.name || ship.name || "",
    address: [ship.detail, ship.ward, ship.district, ship.province]
      .filter(Boolean)
      .join(", "),
    phone: ship.phone || "",
    price:
      o.totalAfterDiscountAndShipping != null
        ? `${Number(o.totalAfterDiscountAndShipping).toLocaleString("vi-VN")} ₫`
        : "—",
    paymentStatus: paymentStatusLabel(ps),
    paymentMethod:
      o.payment.method === "VNPAY"
        ? "VNPAY"
        : o.payment.method === "COD"
          ? "Thanh toán khi nhận hàng"
          : String(o.payment.method ?? ""),
    orderStatus: orderStatusLabel(status),
    orderStatusRaw: status,
    paymentMethodRaw: o.payment.method.toLowerCase(),
    paymentStatusRaw: String(o.payment.paymentStatus ?? "").toLowerCase(),
    shipperId: o.shipper?.id,
    shipperName: o.shipper?.name,
    deliveryFailReason: o.deliveryFailReason,
  };
}

function extractOrdersListBody(
  body: OrdersResponse | OrdersListApiBody,
): unknown[] {
  if ("orders" in body && Array.isArray(body.orders)) return body.orders;
  if ("data" in body && Array.isArray(body.data)) return body.data;
  return [];
}

const ListOrderPage: React.FC = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "cancel">("orders");
  const [assignOrder, setAssignOrder] = useState<Order | null>(null);
  const [shippers, setShippers] = useState<
    Array<{ id: string; name: string; email: string; phone: string | null }>
  >([]);
  const [selectedShipperId, setSelectedShipperId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });

  const debouncedSetSearch = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedSearch(value);
        setPage(1);
      }, 350),
    [],
  );

  useEffect(() => {
    debouncedSetSearch(searchInput);
    return () => debouncedSetSearch.cancel();
  }, [searchInput, debouncedSetSearch]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const statusApi = STATUS_LABEL_TO_API[statusFilter];
      const paymentApi = PAYMENT_LABEL_TO_API[paymentFilter];
      const res = await adminOrderService.getAllOrders({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch.trim() || undefined,
        status: statusApi,
        paymentStatus: paymentApi,
      });
      const body = res.data as OrdersResponse | OrdersListApiBody;
      const normalized = extractOrdersListBody(body).map((row) =>
        normalizeOrderListApiRow(row),
      );
      setOrders(normalized.map(mapNormalizedOrderToRow));
      const p = body.pagination;
      setPagination({
        total: p?.total ?? normalized.length,
        totalPages: p?.totalPages ?? 1,
        hasNext: p?.hasNext ?? false,
        hasPrev: p?.hasPrev ?? false,
      });
    } catch {
      setOrders([]);
      setFetchError(
        "Không tải được danh sách đơn. Kiểm tra kết nối và thử lại.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, paymentFilter]);

  useEffect(() => {
    if (tab === "orders") void fetchOrders();
  }, [tab, fetchOrders]);

  useEffect(() => {
    if (!selectedOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOrder(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedOrder]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const handleViewDetails = async (order: Order) => {
    try {
      const res = await adminOrderService.getOrderDetail(order._id);
      const normalized = normalizeOrderListApiRow(res.data.data);
      setSelectedOrder(mapNormalizedOrderToRow(normalized));
    } catch {
      setSelectedOrder(order);
    }
  };

  const handleCloseModal = () => {
    setSelectedOrder(null);
  };

  const handlePaymentFilter = (status: string) => {
    setPaymentFilter(status);
    setPage(1);
  };

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: "confirmed" | "preparing",
  ) => {
    try {
      await adminOrderService.updateOrderStatus(orderId, { status });
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const openAssignModal = async (order: Order) => {
    setAssignOrder(order);
    setSelectedShipperId(order.shipperId ?? "");
    try {
      const res = await adminOrderService.listShippers();
      setShippers(res.data.data ?? []);
    } catch {
      setShippers([]);
    }
  };

  const handleAssignShipper = async () => {
    if (!assignOrder || !selectedShipperId) return;
    setAssigning(true);
    try {
      await adminOrderService.assignShipper(assignOrder._id, {
        shipperId: selectedShipperId,
      });
      setAssignOrder(null);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    } finally {
      setAssigning(false);
    }
  };

  const handleRetryDelivery = async (orderId: string) => {
    try {
      await adminOrderService.retryDelivery(orderId);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const handleAwaitReturn = async (orderId: string) => {
    try {
      await adminOrderService.awaitReturn(orderId);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const handleCompleteReturn = async (orderId: string) => {
    try {
      await adminOrderService.completeReturn(orderId);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const statusBadgeClass = (raw?: string) => orderStatusStyle(raw ?? "");

  const adminActionItems = (order: Order) => {
    const status = order.orderStatusRaw ?? "";
    const items: Array<{ label: string; onClick: () => void }> = [
      {
        label: "Xem chi tiết",
        onClick: () => void handleViewDetails(order),
      },
    ];
    if (canAdminConfirmOrder(order)) {
      items.push({
        label: "Xác nhận đơn",
        onClick: () => void handleUpdateOrderStatus(order._id, "confirmed"),
      });
    }
    if (status === ORDER_STATUS.CONFIRMED) {
      items.push({
        label: "Chuẩn bị hàng",
        onClick: () => void handleUpdateOrderStatus(order._id, "preparing"),
      });
    }
    if (
      status === ORDER_STATUS.PREPARING ||
      status === ORDER_STATUS.AWAITING_RETRY
    ) {
      items.push({
        label: "Phân công shipper",
        onClick: () => void openAssignModal(order),
      });
    }
    if (status === ORDER_STATUS.DELIVERY_FAILED) {
      items.push(
        {
          label: "Chờ giao lại",
          onClick: () => void handleRetryDelivery(order._id),
        },
        {
          label: "Phân công lại",
          onClick: () => void openAssignModal(order),
        },
        {
          label: "Chờ hoàn hàng",
          onClick: () => void handleAwaitReturn(order._id),
        },
      );
    }
    if (status === ORDER_STATUS.AWAITING_RETRY) {
      items.push({
        label: "Chờ hoàn hàng",
        onClick: () => void handleAwaitReturn(order._id),
      });
    }
    if (status === ORDER_STATUS.AWAITING_RETURN) {
      items.push({
        label: "Hoàn tất hoàn hàng",
        onClick: () => void handleCompleteReturn(order._id),
      });
    }
    return items;
  };

  const paymentBadgeClass = (label: string) => {
    if (label === "Đã thanh toán")
      return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200";
    if (label === "Thanh toán thất bại")
      return "bg-rose-50 text-rose-800 ring-1 ring-rose-200";
    if (label === "Đã hoàn tiền" || label === "Hoàn một phần")
      return "bg-orange-50 text-orange-900 ring-1 ring-orange-200";
    return "bg-amber-50 text-amber-900 ring-1 ring-amber-200";
  };

  const rangeStart = pagination.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, pagination.total);

  const skeletonRows = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 px-0 py-2 font-sans text-slate-900 sm:px-2 md:py-4 md:px-4">
      <div className="mx-auto max-w-7xl min-w-0 space-y-6">
        <header className="rounded-2xl border border-slate-200/80 bg-white px-5 py-6 shadow-sm md:px-8 md:py-7">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Quản lý đơn hàng
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
            Quản lý đơn hàng, phân công shipper, theo dõi tiến độ và xử lý giao hàng thất bại.
          </p>
        </header>

        <div
          className="flex min-w-0 flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1"
          role="tablist"
          aria-label="Phân khu quản lý đơn"
        >
          <button
            role="tab"
            type="button"
            id="orders-tab"
            aria-selected={tab === "orders"}
            aria-controls="orders-panel"
            tabIndex={tab === "orders" ? 0 : -1}
            onClick={() => setTab("orders")}
            className={`min-w-0 flex-1 cursor-pointer rounded-lg px-3 py-2.5 text-center text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 sm:flex-none sm:px-4 ${
              tab === "orders"
                ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Danh sách đơn hàng
          </button>
          <button
            role="tab"
            type="button"
            id="cancel-tab"
            aria-selected={tab === "cancel"}
            aria-controls="cancel-panel"
            tabIndex={tab === "cancel" ? 0 : -1}
            onClick={() => setTab("cancel")}
            className={`min-w-0 flex-1 cursor-pointer rounded-lg px-3 py-2.5 text-center text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 sm:flex-none sm:px-4 ${
              tab === "cancel"
                ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Yêu cầu hủy đơn
          </button>
        </div>

        {tab === "orders" && (
          <div
            id="orders-panel"
            role="tabpanel"
            aria-labelledby="orders-tab"
            className="space-y-4"
          >
            {fetchError ? (
              <div
                className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                role="alert"
              >
                <p className="min-w-0 break-words text-sm text-rose-900">
                  {fetchError}
                </p>
                <button
                  type="button"
                  onClick={() => void fetchOrders()}
                  disabled={loading}
                  className="cursor-pointer shrink-0 rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                >
                  Thử lại
                </button>
              </div>
            ) : null}

            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
              <div className="flex flex-col gap-4">
                <div className="relative w-full max-w-xl">
                  <HiOutlineSearch
                    className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    aria-hidden
                  />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={handleSearchChange}
                    placeholder="Mã đơn, tên, email hoặc SĐT khách…"
                    className="w-full cursor-text rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-shadow duration-200 placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 focus-visible:ring-2"
                    aria-label="Tìm kiếm đơn hàng"
                  />
                </div>
                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
                  <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:gap-4">
                    <div className="min-w-0 flex-1 sm:max-w-[220px]">
                      <label
                        htmlFor="filter-payment"
                        className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        Thanh toán
                      </label>
                      <select
                        id="filter-payment"
                        className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition-colors duration-200 hover:border-slate-300 focus-visible:border-slate-400 focus-visible:ring-2 focus-visible:ring-slate-200"
                        onChange={(e) => handlePaymentFilter(e.target.value)}
                        value={paymentFilter}
                        aria-label="Lọc theo trạng thái thanh toán"
                      >
                        <option value="">Tất cả</option>
                        <option value="Đã thanh toán">Đã thanh toán</option>
                        <option value="Chưa thanh toán">Chưa thanh toán</option>
                        <option value="Thanh toán thất bại">Thanh toán thất bại</option>
                        <option value="Đã hoàn tiền">Đã hoàn tiền</option>
                      </select>
                    </div>
                    <div className="min-w-0 flex-1 sm:max-w-[260px]">
                      <label
                        htmlFor="filter-status"
                        className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        Trạng thái đơn
                      </label>
                      <select
                        id="filter-status"
                        className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition-colors duration-200 hover:border-slate-300 focus-visible:border-slate-400 focus-visible:ring-2 focus-visible:ring-slate-200"
                        onChange={(e) => handleStatusFilter(e.target.value)}
                        value={statusFilter}
                        aria-label="Lọc theo trạng thái đơn hàng"
                      >
                        {STATUS_FILTER_OPTIONS.map((opt) => (
                          <option key={opt.value || "all"} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 sm:shrink-0 sm:text-right">
                    Tổng{" "}
                    <span className="font-semibold text-slate-900">
                      {pagination.total}
                    </span>{" "}
                    đơn
                  </p>
                </div>
              </div>
            </section>

            <div className="max-w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="max-h-[min(70vh,720px)] max-w-full min-w-0 overflow-x-auto overflow-y-auto overscroll-contain">
                <table className="panel-data-table w-full min-w-[720px] text-left text-sm sm:min-w-[860px]">
                  <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 shadow-[inset_0_-1px_0_0_rgb(226_232_240)]">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-3.5">Mã đơn</th>
                      <th className="whitespace-nowrap px-4 py-3.5">
                        Khách hàng
                      </th>
                      <th className="min-w-[180px] px-4 py-3.5">Địa chỉ</th>
                      <th className="whitespace-nowrap px-4 py-3.5">SĐT</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Tổng</th>
                      <th className="whitespace-nowrap px-4 py-3.5">
                        Thanh toán
                      </th>
                      {/* <th className="whitespace-nowrap px-4 py-3.5">PTTT</th> */}
                      <th className="whitespace-nowrap px-4 py-3.5">
                        Trạng thái
                      </th>
                      <th className="whitespace-nowrap px-4 py-3.5">
                        Shipper
                      </th>
                      <th className="px-4 py-3.5 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {loading ? (
                      skeletonRows.map((row) => (
                        <tr
                          key={`sk-${row}`}
                          className="animate-pulse motion-reduce:animate-none"
                        >
                          <td className="px-4 py-3.5">
                            <div className="h-3 w-20 rounded bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-3 w-24 rounded bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-3 max-w-[200px] rounded bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-3 w-24 rounded bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-3 w-16 rounded bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-6 w-28 rounded-full bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-3 w-20 rounded bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="h-6 w-24 rounded-full bg-slate-100 motion-reduce:animate-none" />
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <div className="mx-auto h-7 w-7 rounded-full bg-slate-100 motion-reduce:animate-none" />
                          </td>
                        </tr>
                      ))
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="px-4 py-14 text-center">
                          {fetchError ? (
                            <p className="text-sm text-slate-500">
                              Xem thông báo lỗi phía trên để thử tải lại.
                            </p>
                          ) : (
                            <>
                              <p className="text-base font-medium text-slate-800">
                                Không có đơn hàng phù hợp
                              </p>
                              <p className="mt-2 text-sm text-slate-500">
                                Thử đổi bộ lọc hoặc từ khóa tìm kiếm.
                              </p>
                            </>
                          )}
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr
                          key={order._id}
                          className="transition-colors duration-150 hover:bg-slate-50/90"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-800">
                            {order.orderCode}
                          </td>
                          <td className="max-w-[140px] truncate px-4 py-3.5 text-slate-800">
                            {order.customerName || "—"}
                          </td>
                          <td className="max-w-xs px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                            {order.address || "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-slate-800">
                            {order.phone || "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-medium tabular-nums text-slate-900">
                            {order.price}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentBadgeClass(order.paymentStatus)}`}
                            >
                              {order.paymentStatus}
                            </span>
                          </td>
                          {/* <td className="max-w-[160px] truncate px-4 py-3.5 text-xs text-slate-600">
                            {order.paymentMethod || "—"}
                          </td> */}
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(order.orderStatusRaw)}`}
                            >
                              {order.orderStatus}
                            </span>
                          </td>
                          <td className="max-w-[140px] truncate px-4 py-3.5 text-slate-700">
                            {order.shipperName || "—"}
                          </td>
                          <td
                            className="px-4 py-3.5 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex justify-center">
                              <AdminRowActionMenu
                                items={adminActionItems(order)}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {!loading ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3">
                  <p className="min-w-0 flex-1 text-xs leading-relaxed text-slate-600">
                    {pagination.total === 0 ? (
                      "Chưa có đơn trong danh sách hiện tại."
                    ) : (
                      <>
                        Hiển thị{" "}
                        <span className="font-medium text-slate-800">
                          {rangeStart}–{rangeEnd}
                        </span>{" "}
                        trong{" "}
                        <span className="font-medium text-slate-800">
                          {pagination.total}
                        </span>{" "}
                        đơn
                        {pagination.totalPages > 1 ? (
                          <>
                            {" "}
                            · Trang {page}/{pagination.totalPages}
                          </>
                        ) : null}
                      </>
                    )}
                  </p>
                  {pagination.totalPages > 1 ? (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={!pagination.hasPrev || loading}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                      >
                        Trước
                      </button>
                      <button
                        type="button"
                        disabled={!pagination.hasNext || loading}
                        onClick={() =>
                          setPage((p) => (pagination.hasNext ? p + 1 : p))
                        }
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                      >
                        Sau
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {tab === "cancel" && (
          <div
            id="cancel-panel"
            role="tabpanel"
            aria-labelledby="cancel-tab"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"
          >
            <CancelRequestList />
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={handleCloseModal}
          role="presentation"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl md:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute right-4 top-4 cursor-pointer rounded-lg p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              title="Đóng"
              aria-label="Đóng"
            >
              <HiOutlineX className="h-5 w-5" aria-hidden />
            </button>
            <h2
              id="order-detail-title"
              className="mb-6 border-b border-slate-100 pb-4 text-center text-xl font-semibold text-slate-900"
            >
              Chi tiết đơn hàng
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Mã đơn hàng
                </dt>
                <dd className="text-right font-mono text-slate-900">
                  {selectedOrder.orderCode}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Khách hàng
                </dt>
                <dd className="text-right text-slate-900">
                  {selectedOrder.customerName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">Địa chỉ</dt>
                <dd className="max-w-[60%] text-right text-slate-900 break-words">
                  {selectedOrder.address}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Số điện thoại
                </dt>
                <dd className="text-right text-slate-900">
                  {selectedOrder.phone}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">Tổng</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {selectedOrder.price}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Thanh toán
                </dt>
                <dd className="text-right text-slate-900">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentBadgeClass(selectedOrder.paymentStatus)}`}
                  >
                    {selectedOrder.paymentStatus}
                  </span>
                </dd>
              </div>
              {/* <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">PTTT</dt>
                <dd className="text-right text-slate-900">
                  {selectedOrder.paymentMethod}
                </dd>
              </div> */}
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Trạng thái
                </dt>
                <dd className="text-right">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(selectedOrder.orderStatusRaw)}`}
                  >
                    {selectedOrder.orderStatus}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Shipper
                </dt>
                <dd className="text-right text-slate-900">
                  {selectedOrder.shipperName || "Chưa phân công"}
                </dd>
              </div>
              {selectedOrder.deliveryFailReason ? (
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 font-medium text-slate-500">
                    Lý do thất bại
                  </dt>
                  <dd className="max-w-[60%] text-right text-rose-700 break-words">
                    {selectedOrder.deliveryFailReason}
                  </dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="cursor-pointer rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white shadow transition-colors duration-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {assignOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={() => setAssignOrder(null)}
          role="presentation"
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-shipper-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="assign-shipper-title"
              className="mb-2 text-lg font-semibold text-slate-900"
            >
              Phân công shipper
            </h2>
            <p className="mb-4 text-sm text-slate-600">
              Đơn {assignOrder.orderCode} · {assignOrder.customerName}
            </p>
            <label
              htmlFor="assign-shipper"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Shipper
            </label>
            <select
              id="assign-shipper"
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-slate-200"
              value={selectedShipperId}
              onChange={(e) => setSelectedShipperId(e.target.value)}
            >
              <option value="">Chọn shipper</option>
              {shippers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.phone ? ` · ${s.phone}` : ""}
                </option>
              ))}
            </select>
            {shippers.length === 0 ? (
              <p className="mt-2 text-sm text-amber-700">
                Chưa có tài khoản shipper đang hoạt động.
              </p>
            ) : null}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignOrder(null)}
                className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={!selectedShipperId || assigning}
                onClick={() => void handleAssignShipper()}
                className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning ? "Đang lưu..." : "Phân công"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListOrderPage;
