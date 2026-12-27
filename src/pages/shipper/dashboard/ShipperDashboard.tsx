import { useCallback, useEffect, useState } from "react";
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
} from "../shipper-order-display";

const formatVnd = (n: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

type CodReconciliationOrder = {
  id: string;
  code: string;
  customerName: string;
  deliveredAt: string;
  amount: number;
};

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
  const [dateFrom, setDateFrom] = useState(getToday);
  const [dateTo, setDateTo] = useState(getToday);
  const [codReport, setCodReport] = useState<{
    totalOrders: number;
    totalAmount: number;
    orders: CodReconciliationOrder[];
  }>({ totalOrders: 0, totalAmount: 0, orders: [] });
  const [codReportLoading, setCodReportLoading] = useState(true);
  const [codReportError, setCodReportError] = useState("");

  const loadCodReport = useCallback(async (from: string, to: string) => {
    setCodReportLoading(true);
    setCodReportError("");
    try {
      const res = await shipperOrderService.getCodReconciliation({ from, to });
      setCodReport({
        totalOrders: Number(res.data.data.totalOrders),
        totalAmount: Number(res.data.data.totalAmount),
        orders: res.data.data.orders,
      });
    } catch {
      setCodReport({ totalOrders: 0, totalAmount: 0, orders: [] });
      setCodReportError("Không thể tải báo cáo đối soát. Vui lòng thử lại.");
    } finally {
      setCodReportLoading(false);
    }
  }, []);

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

  useEffect(() => {
    const today = getToday();
    void loadCodReport(today, today);
  }, [loadCodReport]);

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
      label: "Tiền cần thu hộ",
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

        <section className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
            <h2 className="text-base font-semibold text-slate-900">
              Đối soát tiền thu hộ
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chỉ tính đơn thu hộ đã giao thành công trong khoảng ngày đã chọn.
            </p>
            <form
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                void loadCodReport(dateFrom, dateTo);
              }}
            >
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Từ ngày
                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo}
                  onChange={(event) => setDateFrom(event.target.value)}
                  required
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Đến ngày
                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom}
                  onChange={(event) => setDateTo(event.target.value)}
                  required
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10"
                />
              </label>
              <button
                type="submit"
                disabled={
                  codReportLoading ||
                  !dateFrom ||
                  !dateTo ||
                  dateFrom > dateTo
                }
                className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {codReportLoading ? "Đang tải..." : "Xem báo cáo"}
              </button>
            </form>
          </div>

          <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-2 sm:px-5">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-600">
                Số đơn thu hộ đã giao
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {codReportLoading ? "—" : codReport.totalOrders}
              </p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-800">
                Tổng tiền cần đối soát
              </p>
              <p className="mt-1 text-2xl font-semibold text-emerald-900">
                {codReportLoading ? "—" : formatVnd(codReport.totalAmount)}
              </p>
            </div>
          </div>

          {codReportError ? (
            <p className="px-4 py-3 text-sm text-rose-700" role="alert">
              {codReportError}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="panel-data-table min-w-full text-[13px] text-slate-800">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-3 py-3 sm:px-4">Mã đơn</th>
                    <th className="px-3 py-3 sm:px-4">Khách hàng</th>
                    <th className="px-3 py-3 sm:px-4">Thời điểm giao</th>
                    <th className="px-3 py-3 text-right sm:px-4">Tiền thu</th>
                  </tr>
                </thead>
                <tbody>
                  {codReportLoading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-slate-600"
                      >
                        Đang tải báo cáo...
                      </td>
                    </tr>
                  ) : codReport.orders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-slate-600"
                      >
                        Không có đơn thu hộ giao thành công trong khoảng ngày này.
                      </td>
                    </tr>
                  ) : (
                    codReport.orders.map((order) => (
                      <tr key={order.id}>
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-slate-600 sm:px-4">
                          {order.code}
                        </td>
                        <td className="px-3 py-3 text-slate-800 sm:px-4">
                          {order.customerName || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600 sm:px-4">
                          {new Date(order.deliveredAt).toLocaleString("vi-VN")}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-900 sm:px-4">
                          {formatVnd(order.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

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
                  <th className="px-3 py-3 sm:px-4">Tiền thu hộ</th>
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
                        {formatVnd(order.codAmount)}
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
