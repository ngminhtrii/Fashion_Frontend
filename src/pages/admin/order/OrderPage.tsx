import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { debounce } from "lodash";
import { HiOutlineX } from "react-icons/hi";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { adminOrderService } from "../../../repositories/order.repository";
// import type { OrderQuery } from "../../../models/request/order-query-request.model";
import type { Order as OrderModel } from "../../../models/order/order.model";
import type { OrdersListApiBody } from "../../../models/response/orders-list-api-body.model";
import type { OrdersResponse } from "../../../models/response/orders-response.model";
import { normalizeOrderListApiRow } from "../../../utils/normalize-order-list-api";
import CancelRequestList from "./CancelRequestList";
import ReturnRequestList from "./ReturnRequestList";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination, {
  ADMIN_PAGE_SIZE,
} from "../../../components/Admin/AdminPagination";
import {
  ORDER_STATUS,
  // ORDER_STATUS_LABEL,
  orderStatusLabel,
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
  pickupProofUrl?: string;
  deliveryProofUrl?: string;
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

// const STATUS_FILTER_OPTIONS: { label: string; value: string }[] = [
//   { label: "Tất cả", value: "" },
//   ...Object.values(ORDER_STATUS).map((value) => ({
//     label: ORDER_STATUS_LABEL[value],
//     value,
//   })),
// ];

// const STATUS_LABEL_TO_API: Record<string, OrderQuery["status"] | undefined> = {
//   "": undefined,
//   ...Object.fromEntries(
//     Object.values(ORDER_STATUS).map((value) => [value, value]),
//   ),
// };

const PAGE_SIZE = ADMIN_PAGE_SIZE;

// const PAYMENT_LABEL_TO_API: Record<
//   string,
//   OrderQuery["paymentStatus"] | undefined
// > = {
//   "": undefined,
//   "Đã thanh toán": "paid",
//   "Chưa thanh toán": "not_paid",
//   "Thanh toán thất bại": "failed",
//   "Đã hoàn tiền": "refunded",
// };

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
    paymentMethodRaw: String(o.payment?.method ?? "cod").toLowerCase(),
    paymentStatusRaw: String(o.payment.paymentStatus ?? "").toLowerCase(),
    shipperId: o.shipper?.id,
    shipperName: o.shipper?.name,
    deliveryFailReason: o.deliveryFailReason,
    pickupProofUrl: o.pickupProofUrl,
    deliveryProofUrl: o.deliveryProofUrl,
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
  const confirm = useConfirm();
  const [searchInput, setSearchInput] = useState("");
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [cancelSearchQuery, setCancelSearchQuery] = useState("");
  const [returnSearchQuery, setReturnSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  // const [paymentFilter, setPaymentFilter] = useState("");
  // const [statusFilter, setStatusFilter] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "cancel" | "return">("orders");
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
      // const statusApi = STATUS_LABEL_TO_API[statusFilter];
      // const paymentApi = PAYMENT_LABEL_TO_API[paymentFilter];
      const res = await adminOrderService.getAllOrders({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch.trim() || undefined,
        // status: statusApi,
        // paymentStatus: paymentApi,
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
  }, [page, debouncedSearch]);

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

  const handleBackSearch = () => {
    setIsSearchVisible(false);
    if (tab === "cancel") setCancelSearchQuery("");
    else if (tab === "return") setReturnSearchQuery("");
    else setSearchInput("");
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

  // const handlePaymentFilter = (status: string) => {
  //   setPaymentFilter(status);
  //   setPage(1);
  // };

  // const handleStatusFilter = (status: string) => {
  //   setStatusFilter(status);
  //   setPage(1);
  // };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: "confirmed" | "preparing",
  ) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message:
        status === "confirmed"
          ? "Xác nhận đơn hàng này?"
          : "Chuyển đơn hàng sang chuẩn bị hàng?",
      confirmLabel: "Xác nhận",
    });
    if (!ok) return;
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
    const isReassignment = Boolean(assignOrder.shipperId);
    const ok = await confirm({
      title: isReassignment
        ? "Xác nhận đổi người giao hàng"
        : "Xác nhận phân công",
      message: isReassignment
        ? "Đổi người giao hàng phụ trách đơn hàng này?"
        : "Phân công người giao hàng cho đơn hàng này?",
      confirmLabel: isReassignment ? "Đổi người giao hàng" : "Phân công",
    });
    if (!ok) return;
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
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: "Chuyển đơn hàng sang chờ giao lại?",
      confirmLabel: "Xác nhận",
    });
    if (!ok) return;
    try {
      await adminOrderService.retryDelivery(orderId);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const handleAwaitReturn = async (orderId: string) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: "Chuyển đơn hàng sang chờ hoàn hàng?",
      confirmLabel: "Xác nhận",
    });
    if (!ok) return;
    try {
      await adminOrderService.awaitReturn(orderId);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const handleCompleteReturn = async (orderId: string) => {
    const ok = await confirm({
      title: "Xác nhận hoàn hàng",
      message: "Hoàn tất hoàn hàng cho đơn này?",
      confirmLabel: "Hoàn tất",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminOrderService.completeReturn(orderId);
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };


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
        label: "Phân công người giao hàng",
        onClick: () => void openAssignModal(order),
      });
    }
    if (status === ORDER_STATUS.AWAITING_SHIPPER && order.shipperId) {
      items.push({
        label: "Đổi người giao hàng",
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

  const hasActiveFilters = Boolean(searchInput.trim());
    // || Boolean(paymentFilter) || Boolean(statusFilter);

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách đơn hàng
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-3xl lg:shrink-0">
              {!isSearchVisible ? (
                <button
                  type="button"
                  onClick={() => setIsSearchVisible(true)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                >
                  <IoIosSearch className="text-lg text-slate-500" aria-hidden />
                  Tìm kiếm
                </button>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md">
                  <button
                    type="button"
                    onClick={handleBackSearch}
                    className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-200/80 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    aria-label="Đóng tìm kiếm"
                  >
                    <IoIosSearch className="text-xl" aria-hidden />
                  </button>
                  <input
                    type="search"
                    value={
                      tab === "cancel"
                        ? cancelSearchQuery
                        : tab === "return"
                          ? returnSearchQuery
                          : searchInput
                    }
                    onChange={
                      tab === "cancel"
                        ? (e) => setCancelSearchQuery(e.target.value)
                        : tab === "return"
                          ? (e) => setReturnSearchQuery(e.target.value)
                          : handleSearchChange
                    }
                    placeholder={
                      tab === "cancel" || tab === "return"
                        ? "Mã đơn, tên hoặc email..."
                        : "Mã đơn, tên, email hoặc SĐT..."
                    }
                    autoFocus
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              )}
              {/*
              <select
                id="filter-payment"
                className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm transition-colors duration-200 hover:border-slate-300 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                onChange={(e) => handlePaymentFilter(e.target.value)}
                value={paymentFilter}
                aria-label="Lọc theo trạng thái thanh toán"
              >
                <option value="">Tất cả thanh toán</option>
                <option value="Đã thanh toán">Đã thanh toán</option>
                <option value="Chưa thanh toán">Chưa thanh toán</option>
                <option value="Thanh toán thất bại">Thanh toán thất bại</option>
                <option value="Đã hoàn tiền">Đã hoàn tiền</option>
              </select>
              <select
                id="filter-status"
                className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm transition-colors duration-200 hover:border-slate-300 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                onChange={(e) => handleStatusFilter(e.target.value)}
                value={statusFilter}
                aria-label="Lọc theo trạng thái đơn hàng"
              >
                {STATUS_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value || "all"} value={opt.value}>
                    {opt.value ? opt.label : "Tất cả trạng thái"}
                  </option>
                ))}
              </select>
              */}
            </div>
        </div>

        <div
          className="mb-4 flex flex-wrap gap-1 border-b border-slate-200"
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
            className={`cursor-pointer border-b-2 -mb-px px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              tab === "orders"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Đơn hàng
          </button>
          <button
            role="tab"
            type="button"
            id="cancel-tab"
            aria-selected={tab === "cancel"}
            aria-controls="cancel-panel"
            tabIndex={tab === "cancel" ? 0 : -1}
            onClick={() => setTab("cancel")}
            className={`cursor-pointer border-b-2 -mb-px px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              tab === "cancel"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Yêu cầu hủy đơn
          </button>
          <button
            role="tab"
            type="button"
            id="return-tab"
            aria-selected={tab === "return"}
            aria-controls="return-panel"
            tabIndex={tab === "return" ? 0 : -1}
            onClick={() => setTab("return")}
            className={`cursor-pointer border-b-2 -mb-px px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              tab === "return"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Yêu cầu trả hàng
          </button>
        </div>

        {tab === "orders" && (
          <div id="orders-panel" role="tabpanel" aria-labelledby="orders-tab">
            {fetchError ? (
              <div
                className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                role="alert"
              >
                {fetchError}
              </div>
            ) : null}

            <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="panel-data-table min-w-full text-[13px] text-slate-800">
                  <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="whitespace-nowrap px-3 py-3 align-middle sm:px-4">
                        Mã đơn
                      </th>
                      <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                        Khách hàng
                      </th>
                      <th className="min-w-[180px] px-3 py-3 align-middle sm:px-4">
                        Địa chỉ
                      </th>
                      <th className="min-w-[120px] px-3 py-3 align-middle sm:px-4">
                        SĐT
                      </th>
                      <th className="whitespace-nowrap px-3 py-3 align-middle sm:px-4">
                        Tổng
                      </th>
                      <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                        Thanh toán
                      </th>
                      <th className="min-w-[160px] px-3 py-3 align-middle sm:px-4">
                        Trạng thái
                      </th>
                      <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                        Người giao hàng
                      </th>
                      <th className="w-32 px-3 py-3 text-center align-middle sm:px-4">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-14 text-center">
                          <p className="text-sm font-medium text-slate-700">
                            Đang tải...
                          </p>
                        </td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-14 sm:px-6">
                          <div className="mx-auto flex max-w-md flex-col items-center text-center">
                            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                              <HiOutlineInbox className="h-6 w-6" aria-hidden />
                            </span>
                            <p className="text-sm font-medium text-slate-900">
                              {hasActiveFilters
                                ? "Không tìm thấy đơn hàng"
                                : "Chưa có đơn hàng"}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {hasActiveFilters
                                ? "Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
                                : "Đơn hàng sẽ hiển thị tại đây khi có dữ liệu."}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr
                          key={order._id}
                          className="transition-colors duration-150 hover:bg-slate-50/90"
                        >
                          <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-xs tabular-nums text-slate-500 sm:px-4">
                            {order.orderCode}
                          </td>
                          <td className="px-3 py-3 align-top text-sm font-medium text-slate-900 sm:px-4">
                            {order.customerName || "—"}
                          </td>
                          <td className="max-w-xs px-3 py-3 align-top text-slate-600 sm:px-4">
                            <p className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]">
                              {order.address || "—"}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 align-top text-slate-700 sm:px-4">
                            {order.phone || "—"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 align-top tabular-nums text-slate-700 sm:px-4">
                            {order.price}
                          </td>
                          <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                            {order.paymentStatus}
                          </td>
                          <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                            {order.orderStatus}
                          </td>
                          <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                            {order.shipperName || "—"}
                          </td>
                          <td
                            className="px-3 py-3 align-top sm:px-4"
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
              <AdminPagination
                page={page}
                totalPages={Math.max(1, pagination.totalPages)}
                onPageChange={setPage}
                disabled={loading}
              />
            </div>
          </div>
        )}

        {tab === "cancel" && (
          <div
            id="cancel-panel"
            role="tabpanel"
            aria-labelledby="cancel-tab"
          >
            <CancelRequestList searchQuery={cancelSearchQuery} />
          </div>
        )}

        {tab === "return" && (
          <div
            id="return-panel"
            role="tabpanel"
            aria-labelledby="return-tab"
          >
            <ReturnRequestList searchQuery={returnSearchQuery} />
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
                  {selectedOrder.paymentStatus}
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
                <dd className="text-right text-slate-900">
                  {selectedOrder.orderStatus}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">
                  Người giao hàng
                </dt>
                <dd className="text-right text-slate-900">
                  {selectedOrder.shipperName || "Chưa phân công"}
                </dd>
              </div>
              {selectedOrder.pickupProofUrl || selectedOrder.deliveryProofUrl ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedOrder.pickupProofUrl ? (
                    <figure>
                      <figcaption className="mb-1 text-xs font-medium text-slate-500">
                        Ảnh lấy hàng
                      </figcaption>
                      <a href={selectedOrder.pickupProofUrl} target="_blank" rel="noreferrer">
                        <img
                          src={selectedOrder.pickupProofUrl}
                          alt="Ảnh lấy hàng"
                          className="h-32 w-full rounded-lg border border-slate-200 object-cover"
                        />
                      </a>
                    </figure>
                  ) : null}
                  {selectedOrder.deliveryProofUrl ? (
                    <figure>
                      <figcaption className="mb-1 text-xs font-medium text-slate-500">
                        Ảnh giao hàng
                      </figcaption>
                      <a href={selectedOrder.deliveryProofUrl} target="_blank" rel="noreferrer">
                        <img
                          src={selectedOrder.deliveryProofUrl}
                          alt="Ảnh giao hàng"
                          className="h-32 w-full rounded-lg border border-slate-200 object-cover"
                        />
                      </a>
                    </figure>
                  ) : null}
                </div>
              ) : null}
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
              {assignOrder.shipperId
                ? "Đổi người giao hàng"
                : "Phân công người giao hàng"}
            </h2>
            <p className="mb-4 text-sm text-slate-600">
              Đơn {assignOrder.orderCode} · {assignOrder.customerName}
            </p>
            <label
              htmlFor="assign-shipper"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Người giao hàng
            </label>
            <select
              id="assign-shipper"
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-slate-200"
              value={selectedShipperId}
              onChange={(e) => setSelectedShipperId(e.target.value)}
            >
              <option value="">Chọn người giao hàng</option>
              {shippers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.phone ? ` · ${s.phone}` : ""}
                </option>
              ))}
            </select>
            {shippers.length === 0 ? (
              <p className="mt-2 text-sm text-amber-700">
                Chưa có tài khoản người giao hàng đang hoạt động.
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
                disabled={
                  !selectedShipperId ||
                  selectedShipperId === assignOrder.shipperId ||
                  assigning
                }
                onClick={() => void handleAssignShipper()}
                className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning
                  ? "Đang lưu..."
                  : assignOrder.shipperId
                    ? "Đổi người giao hàng"
                    : "Phân công"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListOrderPage;
