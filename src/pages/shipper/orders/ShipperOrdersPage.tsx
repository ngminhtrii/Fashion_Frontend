import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IoIosSearch } from "react-icons/io";
import {
  MOCK_SHIPPER_ORDERS,
  SHIPPER_STATUS_LABEL,
  SHIPPER_STATUS_STYLE,
  type ShipperDeliveryStatus,
} from "../mock-shipper-data";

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
  { key: "assigned", label: "Chờ lấy" },
  { key: "picking_up", label: "Đang lấy" },
  { key: "in_transit", label: "Đang giao" },
  { key: "delivered", label: "Đã giao" },
  { key: "failed", label: "Thất bại" },
];

const ShipperOrdersPage = () => {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_SHIPPER_ORDERS.filter((order) => {
      const matchTab = tab === "all" || order.status === tab;
      const matchQuery =
        !q ||
        order.code.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q) ||
        order.address.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [tab, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Đơn giao hàng
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Danh sách đơn admin đã phân công cho bạn. Chức năng cập nhật trạng thái
          sẽ bổ sung sau.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto border-b border-stone-200 pb-px">
          {TABS.map((t) => {
            const count =
              t.key === "all"
                ? MOCK_SHIPPER_ORDERS.length
                : MOCK_SHIPPER_ORDERS.filter((o) => o.status === t.key).length;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  tab === t.key
                    ? "border-teal-700 text-teal-800"
                    : "border-transparent text-stone-500 hover:text-stone-800"
                }`}
              >
                {t.label}
                <span className="ml-1.5 rounded-full bg-stone-100 px-1.5 py-0.5 text-xs text-stone-600">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <IoIosSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã đơn, tên, SĐT..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none ring-teal-700/20 focus:border-teal-600 focus:ring-2"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="panel-data-table panel-data-table--stone min-w-[880px] text-sm text-stone-800">
          <thead className="text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="whitespace-nowrap px-4 py-3">Mã đơn</th>
              <th className="min-w-[160px] px-4 py-3">Khách hàng</th>
              <th className="min-w-[200px] px-4 py-3">Địa chỉ</th>
              <th className="whitespace-nowrap px-4 py-3 text-center">SP</th>
              <th className="whitespace-nowrap px-4 py-3">COD</th>
              <th className="whitespace-nowrap px-4 py-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-16 text-center text-sm text-stone-500"
                >
                  Không có đơn phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <Link
                      to={`/shipper/orders/${order.id}`}
                      className="font-semibold text-teal-800 hover:underline"
                    >
                      {order.code}
                    </Link>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {formatDate(order.assignedAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-800">
                      {order.customerName}
                    </p>
                    <p className="text-sm text-stone-500">
                      {order.customerPhone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-stone-700">{order.address}</p>
                    <p className="text-xs text-stone-500">
                      {order.ward}, {order.district}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-stone-700">
                    {order.itemCount}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-800">
                    {order.codAmount > 0 ? formatVnd(order.codAmount) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                        SHIPPER_STATUS_STYLE[order.status]
                      }`}
                    >
                      {SHIPPER_STATUS_LABEL[order.status]}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShipperOrdersPage;
