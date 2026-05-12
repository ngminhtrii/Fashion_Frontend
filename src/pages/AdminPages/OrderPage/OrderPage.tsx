import React, { useState, useEffect, useCallback, useMemo } from "react";
import { debounce } from "lodash";
import { HiOutlineSearch } from "react-icons/hi";
import { adminOrderService } from "../../../services/OrderServiceV2";
import type { OrderQuery } from "../../../services/OrderServiceV2";
import CancelRequestList from "./CancelRequestList";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";

interface Order {
  _id: string;
  orderCode: string;
  customerName: string;
  address: string;
  phone: string;
  price: string;
  paymentStatus: string;
  paymentMethod?: string;
  orderStatus: string;
  orderStatusRaw?: string;
}

const STATUS_LABEL_TO_API: Record<string, OrderQuery["status"] | undefined> = {
  "": undefined,
  "Chờ xác nhận": "pending",
  "Đã xác nhận": "confirmed",
  "Đang giao hàng": "shipping",
  "Giao hàng thành công": "delivered",
  "Đã hủy": "cancelled",
};

const PAGE_SIZE = 15;

const PAYMENT_LABEL_TO_API: Record<
  string,
  OrderQuery["paymentStatus"] | undefined
> = {
  "": undefined,
  "Đã thanh toán": "paid",
  /** Gần đúng: chủ yếu COD chưa hoàn tất; giao dịch thất bại vẫn có thể hiện ở trang khác. */
  "Chưa thanh toán": "pending",
};

function mapApiOrderToRow(o: Record<string, unknown>): Order {
  const id = String(o._id ?? o.id ?? "");
  const user = (o.user ?? {}) as Record<string, unknown>;
  const ship = (o.shippingAddress ?? {}) as Record<string, unknown>;
  const payment = (o.payment ?? {}) as Record<string, unknown>;
  const total = o.totalAfterDiscountAndShipping as number | undefined;
  const status = String(o.status ?? "");

  return {
    _id: id,
    orderCode: String(o.code ?? o.orderCode ?? id),
    customerName: String(user?.name ?? ship?.name ?? ""),
    address: [ship?.detail, ship?.ward, ship?.district, ship?.province]
      .filter(Boolean)
      .join(", "),
    phone: String(ship?.phone ?? user?.phone ?? ""),
    price: total != null ? `${Number(total).toLocaleString("vi-VN")} ₫` : "—",
    paymentStatus:
      payment?.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán",
    paymentMethod:
      payment?.method === "VNPAY"
        ? "VNPAY"
        : payment?.method === "COD"
          ? "Thanh toán khi nhận hàng"
          : String(payment?.method ?? ""),
    orderStatus:
      status === "pending"
        ? "Chờ xác nhận"
        : status === "confirmed"
          ? "Đã xác nhận"
          : status === "shipping"
            ? "Đang giao hàng"
            : status === "delivered"
              ? "Giao hàng thành công"
              : status === "cancelled"
                ? "Đã hủy"
                : status,
    orderStatusRaw: status,
  };
}

const ListOrderPage: React.FC = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"orders" | "cancel">("orders");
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
      const list = res.data.orders || [];
      setOrders(
        list.map((o) =>
          mapApiOrderToRow(o as unknown as Record<string, unknown>),
        ),
      );
      const p = res.data.pagination;
      setPagination({
        total: p.total,
        totalPages: p.totalPages,
        hasNext: p.hasNext,
        hasPrev: p.hasPrev,
      });
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, paymentFilter]);

  useEffect(() => {
    if (tab === "orders") void fetchOrders();
  }, [tab, fetchOrders]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const handleViewDetails = async (order: Order) => {
    try {
      const res = await adminOrderService.getOrderDetail(order._id);
      const o = res.data.data as unknown as Record<string, unknown>;
      setSelectedOrder(mapApiOrderToRow(o));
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

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const validStatus = status as "confirmed" | "shipping" | "delivered";
    try {
      await adminOrderService.updateOrderStatus(orderId, {
        status: validStatus,
      });
      await fetchOrders();
    } catch {
      /* toast từ axios interceptor */
    }
  };

  const statusBadgeClass = (raw?: string) => {
    switch (raw) {
      case "pending":
        return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
      case "confirmed":
        return "bg-sky-50 text-sky-800 ring-1 ring-sky-200";
      case "shipping":
        return "bg-violet-50 text-violet-800 ring-1 ring-violet-200";
      case "delivered":
        return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200";
      case "cancelled":
        return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
      default:
        return "bg-slate-50 text-slate-700 ring-1 ring-slate-200";
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50/80 p-4 font-sans text-slate-900 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Quản lý đơn hàng
          </h1>
          <p className="text-sm text-slate-600 md:text-base">
            Theo dõi đơn, cập nhật trạng thái giao hàng và xử lý yêu cầu hủy.
          </p>
        </header>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`cursor-pointer rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              tab === "orders"
                ? "border-b-2 border-slate-900 text-slate-900"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Danh sách đơn hàng
          </button>
          <button
            type="button"
            onClick={() => setTab("cancel")}
            className={`cursor-pointer rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              tab === "cancel"
                ? "border-b-2 border-slate-900 text-slate-900"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Yêu cầu hủy đơn
          </button>
        </div>

        {tab === "orders" && (
          <>
            <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-end md:justify-between">
              <div className="relative max-w-md flex-1">
                <HiOutlineSearch
                  className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={handleSearchChange}
                  placeholder="Mã đơn, tên, email hoặc SĐT khách…"
                  className="w-full cursor-text rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-shadow duration-200 placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                  aria-label="Tìm kiếm đơn hàng"
                />
              </div>
              <p className="text-sm text-slate-600">
                Tổng{" "}
                <span className="font-semibold text-slate-900">
                  {pagination.total}
                </span>{" "}
                đơn
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-3">Mã đơn</th>
                      <th className="whitespace-nowrap px-4 py-3">
                        Khách hàng
                      </th>
                      <th className="min-w-[180px] px-4 py-3">Địa chỉ</th>
                      <th className="whitespace-nowrap px-4 py-3">SĐT</th>
                      <th className="whitespace-nowrap px-4 py-3">Tổng</th>
                      <th className="whitespace-nowrap px-4 py-3">
                        <span className="mb-1 block">Thanh toán</span>
                        <select
                          className="mt-1 w-full cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-normal normal-case text-slate-800 outline-none transition-colors duration-200 hover:border-slate-300"
                          onChange={(e) => handlePaymentFilter(e.target.value)}
                          value={paymentFilter}
                          aria-label="Lọc trạng thái thanh toán"
                        >
                          <option value="">Tất cả</option>
                          <option value="Đã thanh toán">Đã thanh toán</option>
                          <option value="Chưa thanh toán">
                            Chưa thanh toán
                          </option>
                        </select>
                      </th>
                      <th className="whitespace-nowrap px-4 py-3">PTTT</th>
                      <th className="whitespace-nowrap px-4 py-3">
                        <span className="mb-1 block">Trạng thái</span>
                        <select
                          className="mt-1 w-full min-w-[9rem] cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-normal normal-case text-slate-800 outline-none transition-colors duration-200 hover:border-slate-300"
                          onChange={(e) => handleStatusFilter(e.target.value)}
                          value={statusFilter}
                          aria-label="Lọc trạng thái đơn"
                        >
                          <option value="">Tất cả</option>
                          <option value="Chờ xác nhận">Chờ xác nhận</option>
                          <option value="Đã xác nhận">Đã xác nhận</option>
                          <option value="Đang giao hàng">Đang giao hàng</option>
                          <option value="Giao hàng thành công">
                            Giao hàng thành công
                          </option>
                          <option value="Đã hủy">Đã hủy</option>
                        </select>
                      </th>
                      <th className="px-4 py-3 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-10">
                          <div className="mx-auto max-w-md space-y-2 motion-reduce:animate-none">
                            <div className="h-3 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
                            <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
                            <div className="h-3 w-3/5 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
                          </div>
                        </td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="px-4 py-12 text-center text-slate-500"
                        >
                          Không có đơn hàng phù hợp.
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr
                          key={order._id}
                          className="transition-colors duration-150 hover:bg-slate-50/80"
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-800">
                            {order.orderCode}
                          </td>
                          <td className="max-w-[140px] truncate px-4 py-3 text-slate-800">
                            {order.customerName || "—"}
                          </td>
                          <td className="max-w-xs px-4 py-3 text-xs leading-relaxed text-slate-600">
                            {order.address || "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                            {order.phone || "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                            {order.price}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                            {order.paymentStatus}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                            {order.paymentMethod}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(order.orderStatusRaw)}`}
                            >
                              {order.orderStatus}
                            </span>
                          </td>
                          <td
                            className="px-4 py-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex justify-center">
                              <AdminRowActionMenu
                                items={[
                                  {
                                    label: "Xem chi tiết",
                                    onClick: () =>
                                      void handleViewDetails(order),
                                  },
                                  ...(order.orderStatusRaw === "pending"
                                    ? [
                                        {
                                          label: "Đã xác nhận",
                                          onClick: () =>
                                            void handleUpdateOrderStatus(
                                              order._id,
                                              "confirmed",
                                            ),
                                        },
                                      ]
                                    : []),
                                  ...(order.orderStatusRaw === "confirmed"
                                    ? [
                                        {
                                          label: "Đang giao hàng",
                                          onClick: () =>
                                            void handleUpdateOrderStatus(
                                              order._id,
                                              "shipping",
                                            ),
                                        },
                                      ]
                                    : []),
                                  ...(order.orderStatusRaw === "shipping"
                                    ? [
                                        {
                                          label: "Giao hàng thành công",
                                          onClick: () =>
                                            void handleUpdateOrderStatus(
                                              order._id,
                                              "delivered",
                                            ),
                                        },
                                      ]
                                    : []),
                                ]}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3">
                  <p className="text-xs text-slate-600">
                    Trang {page} / {pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!pagination.hasPrev || loading}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Trước
                    </button>
                    <button
                      type="button"
                      disabled={!pagination.hasNext || loading}
                      onClick={() =>
                        setPage((p) => (pagination.hasNext ? p + 1 : p))
                      }
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Sau
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {tab === "cancel" && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <CancelRequestList />
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl md:p-8">
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute right-4 top-4 cursor-pointer rounded-lg p-1 text-2xl leading-none text-slate-400 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-700"
              title="Đóng"
              aria-label="Đóng"
            >
              ×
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
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 font-medium text-slate-500">PTTT</dt>
                <dd className="text-right text-slate-900">
                  {selectedOrder.paymentMethod}
                </dd>
              </div>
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
            </dl>
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="cursor-pointer rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white shadow transition-colors duration-200 hover:bg-slate-800"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListOrderPage;
