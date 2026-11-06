import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaClipboardList,
  FaTruckLoading,
  FaRoute,
  FaCheckCircle,
  FaTimesCircle,
  FaMoneyBillWave,
} from "react-icons/fa";
import { shipperOrderService } from "../../../repositories/order.repository";
import { normalizeOrderListApiRow } from "../../../utils/normalize-order-list-api";
import {
  mapOrderToShipperDelivery,
  SHIPPER_STATUS_LABEL,
  type ShipperDeliveryOrder,
} from "../mock-shipper-data";

const formatVnd = (n: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

const ShipperDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    awaitingShipper: 0,
    pickedUp: 0,
    delivering: 0,
    delivered: 0,
    failed: 0,
    codPending: 0,
  });
  const [recent, setRecent] = useState<ShipperDeliveryOrder[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await shipperOrderService.getDashboard();
        const body = res.data as {
          data?: {
            stats?: Record<string, number>;
            recent?: unknown[];
          };
        };
        const s = body.data?.stats ?? {};
        setStats({
          awaitingShipper: Number(s.awaitingShipper ?? 0),
          pickedUp: Number(s.pickedUp ?? 0),
          delivering: Number(s.delivering ?? 0),
          delivered: Number(s.delivered ?? s.deliveredToday ?? 0),
          failed: Number(s.failed ?? 0),
          codPending: Number(s.codPending ?? 0),
        });
        setRecent(
          (body.data?.recent ?? []).map((row) =>
            mapOrderToShipperDelivery(normalizeOrderListApiRow(row)),
          ),
        );
      } catch {
        setRecent([]);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const cards = [
    {
      label: "Chờ nhận đơn",
      value: stats.awaitingShipper,
      icon: FaClipboardList,
    },
    {
      label: "Đã nhận hàng",
      value: stats.pickedUp,
      icon: FaTruckLoading,
    },
    {
      label: "Đang giao",
      value: stats.delivering,
      icon: FaRoute,
    },
    {
      label: "Giao thành công",
      value: stats.delivered,
      icon: FaCheckCircle,
    },
    {
      label: "Giao thất bại",
      value: stats.failed,
      icon: FaTimesCircle,
    },
    {
      label: "COD cần thu",
      value: formatVnd(stats.codPending),
      icon: FaMoneyBillWave,
      isMoney: true,
    },
  ];

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Tổng quan giao hàng
            </h1>
          </div>
          {/* <Link
            to="/shipper/orders"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Xem tất cả đơn giao
          </Link> */}
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600">
                  <card.icon className="h-5 w-5" />
                </div>
                <div className="ml-4 min-w-0">
                  <p className="text-sm font-medium text-slate-600">
                    {card.label}
                  </p>
                  <p
                    className={`mt-1 font-semibold tracking-tight text-slate-900 ${
                      card.isMoney ? "text-lg" : "text-2xl"
                    }`}
                  >
                    {loading ? "—" : card.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Đơn gần đây
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="panel-data-table min-w-full text-[13px] text-slate-800">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-3 py-3 sm:px-4">Mã đơn</th>
                  <th className="px-3 py-3 sm:px-4">Khách / Địa chỉ</th>
                  <th className="px-3 py-3 sm:px-4">Trạng thái</th>
                  <th className="px-3 py-3 sm:px-4">COD</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-14 text-center text-sm text-slate-600"
                    >
                      {loading ? "Đang tải..." : "Chưa có đơn được phân công."}
                    </td>
                  </tr>
                ) : (
                  recent.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors duration-150 hover:bg-slate-50/90"
                    >
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs tabular-nums text-slate-500 sm:px-4">
                        <Link
                          to={`/shipper/orders/${order.id}`}
                          className="text-slate-900 hover:underline"
                        >
                          {order.code}
                        </Link>
                      </td>
                      <td className="max-w-xs truncate px-3 py-3 text-slate-600 sm:px-4">
                        {order.customerName} · {order.address}
                      </td>
                      <td className="px-3 py-3 text-slate-700 sm:px-4">
                        {SHIPPER_STATUS_LABEL[order.status] || order.status}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700 sm:px-4">
                        {order.codAmount > 0
                          ? formatVnd(order.codAmount)
                          : "Đã TT"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShipperDashboard;
