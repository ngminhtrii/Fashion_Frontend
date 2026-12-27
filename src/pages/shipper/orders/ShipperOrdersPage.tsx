import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { shipperOrderService } from "../../../repositories/order.repository";
import { normalizeOrderListApiRow } from "../../../utils/normalize-order-list-api";
import { ORDER_STATUS } from "../../../constants/order-status";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";
import {
  mapOrderToShipperDelivery,
  SHIPPER_STATUS_LABEL,
  type ShipperDeliveryOrder,
  type ShipperDeliveryStatus,
} from "../shipper-order-display";

const formatVnd = (n: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

type TabKey = "all" | ShipperDeliveryStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: ORDER_STATUS.AWAITING_SHIPPER, label: "Chờ nhận đơn" },
  { key: ORDER_STATUS.PICKED_UP, label: "Đã nhận hàng" },
  { key: ORDER_STATUS.DELIVERING, label: "Đang giao" },
  { key: ORDER_STATUS.DELIVERED, label: "Thành công" },
  { key: ORDER_STATUS.DELIVERY_FAILED, label: "Thất bại" },
];

const ShipperOrdersPage = () => {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [orders, setOrders] = useState<ShipperDeliveryOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async (status: TabKey) => {
    setLoading(true);
    try {
      const res = await shipperOrderService.getOrders({
        page: 1,
        limit: 100,
        status: status === "all" ? undefined : status,
      });
      const body = res.data as { data?: unknown[] };
      const list = Array.isArray(body.data) ? body.data : [];
      setOrders(
        list.map((row) =>
          mapOrderToShipperDelivery(normalizeOrderListApiRow(row)),
        ),
      );
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOrders(tab);
  }, [tab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      return (
        !q ||
        order.code.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q) ||
        order.address.toLowerCase().includes(q)
      );
    });
  }, [orders, query]);

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filtered);

  const hasActiveFilters = Boolean(query.trim());

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách đơn giao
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
                  onClick={() => {
                    setIsSearchVisible(false);
                    setQuery("");
                  }}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-200/80 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  aria-label="Đóng tìm kiếm"
                >
                  <IoIosSearch className="text-xl" aria-hidden />
                </button>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Mã đơn, tên, SĐT hoặc địa chỉ..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-1 border-b border-slate-200">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`-mb-px cursor-pointer whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
                tab === t.key
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="panel-data-table min-w-full text-[13px] text-slate-800">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="whitespace-nowrap px-3 py-3 sm:px-4">
                    Mã đơn
                  </th>
                  <th className="min-w-[140px] px-3 py-3 sm:px-4">
                    Khách hàng
                  </th>
                  <th className="min-w-[180px] px-3 py-3 sm:px-4">Địa chỉ</th>
                  <th className="whitespace-nowrap px-3 py-3 text-center sm:px-4">
                    SP
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 sm:px-4">
                    Tiền thu hộ
                  </th>
                  <th className="min-w-[140px] px-3 py-3 sm:px-4">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 text-center">
                      <p className="text-sm font-medium text-slate-700">
                        Đang tải...
                      </p>
                    </td>
                  </tr>
                ) : pagedItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 sm:px-6">
                      <div className="mx-auto flex max-w-md flex-col items-center text-center">
                        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                          <HiOutlineInbox className="h-6 w-6" aria-hidden />
                        </span>
                        <p className="text-sm font-medium text-slate-900">
                          {hasActiveFilters
                            ? "Không tìm thấy đơn giao"
                            : "Chưa có đơn giao hàng"}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {hasActiveFilters
                            ? "Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
                            : "Đơn được phân công sẽ hiển thị tại đây."}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pagedItems.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors duration-150 hover:bg-slate-50/90"
                    >
                      <td className="px-3 py-3 sm:px-4">
                        <Link
                          to={`/shipper/orders/${order.id}`}
                          className="font-mono text-xs tabular-nums text-slate-900 hover:underline"
                        >
                          {order.code}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDate(order.assignedAt)}
                        </p>
                      </td>
                      <td className="px-3 py-3 sm:px-4">
                        <p className="text-sm font-medium text-slate-900">
                          {order.customerName}
                        </p>
                        <p className="text-sm text-slate-600">
                          {order.customerPhone}
                        </p>
                      </td>
                      <td className="max-w-xs px-3 py-3 text-slate-600 sm:px-4">
                        <p className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]">
                          {order.address}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {order.ward}, {order.district}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-center tabular-nums text-slate-700 sm:px-4">
                        {order.itemCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700 sm:px-4">
                        {formatVnd(order.codAmount)}
                      </td>
                      <td className="px-3 py-3 text-slate-700 sm:px-4">
                        {SHIPPER_STATUS_LABEL[order.status] || order.status}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default ShipperOrdersPage;
