import { Link } from "react-router-dom";
import {
  FaClipboardList,
  FaTruckLoading,
  FaRoute,
  FaCheckCircle,
  FaTimesCircle,
  FaMoneyBillWave,
} from "react-icons/fa";
import {
  getShipperDashboardStats,
  MOCK_SHIPPER_ORDERS,
  SHIPPER_STATUS_LABEL,
  SHIPPER_STATUS_STYLE,
} from "../mock-shipper-data";

const formatVnd = (n: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

const ShipperDashboard = () => {
  const stats = getShipperDashboardStats();
  const recent = MOCK_SHIPPER_ORDERS.slice(0, 4);

  const cards = [
    {
      label: "Chờ lấy hàng",
      value: stats.assigned,
      icon: FaClipboardList,
      tone: "border-amber-200 bg-amber-50 text-amber-900",
      iconTone: "bg-amber-100 text-amber-700",
    },
    {
      label: "Đang lấy hàng",
      value: stats.pickingUp,
      icon: FaTruckLoading,
      tone: "border-sky-200 bg-sky-50 text-sky-900",
      iconTone: "bg-sky-100 text-sky-700",
    },
    {
      label: "Đang giao",
      value: stats.inTransit,
      icon: FaRoute,
      tone: "border-indigo-200 bg-indigo-50 text-indigo-900",
      iconTone: "bg-indigo-100 text-indigo-700",
    },
    {
      label: "Đã giao",
      value: stats.deliveredToday,
      icon: FaCheckCircle,
      tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
      iconTone: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Giao thất bại",
      value: stats.failed,
      icon: FaTimesCircle,
      tone: "border-rose-200 bg-rose-50 text-rose-900",
      iconTone: "bg-rose-100 text-rose-700",
    },
    {
      label: "COD cần thu",
      value: formatVnd(stats.codPending),
      icon: FaMoneyBillWave,
      tone: "border-teal-200 bg-teal-50 text-teal-900",
      iconTone: "bg-teal-100 text-teal-700",
      isMoney: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Tổng quan giao hàng
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Theo dõi đơn được phân công và trạng thái giao nhận trong ngày.
          </p>
        </div>
        <Link
          to="/shipper/orders"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-700"
        >
          Xem tất cả đơn giao
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border p-4 shadow-sm ${card.tone}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium opacity-80">{card.label}</p>
                <p
                  className={`mt-2 font-semibold tracking-tight ${
                    card.isMoney ? "text-lg" : "text-3xl"
                  }`}
                >
                  {card.value}
                </p>
              </div>
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconTone}`}
              >
                <card.icon className="text-lg" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-base font-semibold text-stone-900">
            Đơn gần đây
          </h2>
          <span className="text-xs text-stone-500">Dữ liệu demo UI</span>
        </div>
        <div className="overflow-x-auto">
          <table className="panel-data-table panel-data-table--stone min-w-[640px] text-sm text-stone-800">
            <thead className="text-xs uppercase tracking-wide text-stone-600">
              <tr>
                <th className="px-4 py-3">Mã đơn</th>
                <th className="px-4 py-3">Khách / Địa chỉ</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">COD</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <Link
                      to={`/shipper/orders/${order.id}`}
                      className="font-semibold text-teal-800 hover:underline"
                    >
                      {order.code}
                    </Link>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-stone-600">
                    {order.customerName} · {order.address}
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
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-800">
                    {order.codAmount > 0 ? formatVnd(order.codAmount) : "Đã TT"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ShipperDashboard;
