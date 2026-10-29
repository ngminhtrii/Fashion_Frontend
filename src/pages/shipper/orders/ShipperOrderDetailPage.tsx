import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";
import { shipperOrderService } from "../../../repositories/order.repository";
import { normalizeOrderListApiRow } from "../../../utils/normalize-order-list-api";
import { ORDER_STATUS } from "../../../constants/order-status";
import {
  mapOrderToShipperDelivery,
  SHIPPER_STATUS_LABEL,
  SHIPPER_STATUS_STYLE,
  type ShipperDeliveryOrder,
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

const ShipperOrderDetailPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<ShipperDeliveryOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [failOpen, setFailOpen] = useState(false);
  const [failNote, setFailNote] = useState("");

  const loadOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const res = await shipperOrderService.getOrderById(orderId);
      const payload = res.data as { data?: unknown };
      setOrder(mapOrderToShipperDelivery(normalizeOrderListApiRow(payload.data)));
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrder();
  }, [orderId]);

  const runAction = async (fn: () => Promise<unknown>) => {
    setActing(true);
    try {
      await fn();
      await loadOrder();
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
        <p className="text-stone-600">Đang tải đơn giao hàng...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
        <p className="text-stone-600">Không tìm thấy đơn giao hàng.</p>
        <button
          type="button"
          onClick={() => navigate("/shipper/orders")}
          className="mt-4 cursor-pointer text-sm font-medium text-teal-800 hover:underline"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  const canAccept = order.status === ORDER_STATUS.AWAITING_SHIPPER;
  const canStart = order.status === ORDER_STATUS.PICKED_UP;
  const canComplete = order.status === ORDER_STATUS.DELIVERING;
  const canFail =
    order.status === ORDER_STATUS.PICKED_UP ||
    order.status === ORDER_STATUS.DELIVERING;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/shipper/orders"
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-700 transition-colors hover:bg-stone-50"
        >
          <FaArrowLeft />
          Danh sách đơn
        </Link>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            SHIPPER_STATUS_STYLE[order.status]
          }`}
        >
          {SHIPPER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 bg-gradient-to-r from-teal-800 to-emerald-800 px-6 py-5 text-white">
          <h1 className="text-2xl font-semibold tracking-tight">{order.code}</h1>
          <p className="mt-1 text-sm text-emerald-100">
            Phân công lúc {formatDate(order.assignedAt)}
          </p>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2">
          <section className="rounded-xl border border-stone-100 bg-stone-50 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-800">
              <FaPhoneAlt className="text-teal-700" />
              Khách nhận hàng
            </h2>
            <p className="font-medium text-stone-900">{order.customerName}</p>
            <a
              href={`tel:${order.customerPhone}`}
              className="mt-1 inline-block text-sm text-teal-800 hover:underline"
            >
              {order.customerPhone}
            </a>
          </section>

          <section className="rounded-xl border border-stone-100 bg-stone-50 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-800">
              <FaMapMarkerAlt className="text-teal-700" />
              Địa chỉ giao
            </h2>
            <p className="text-sm text-stone-800">{order.address}</p>
            <p className="mt-1 text-sm text-stone-500">
              {order.ward}, {order.district}
            </p>
          </section>
        </div>

        <div className="border-t border-stone-100 px-6 py-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-stone-900">
              Sản phẩm ({order.itemCount})
            </h2>
            <p className="text-sm text-stone-600">
              COD:{" "}
              <span className="font-semibold text-stone-900">
                {order.codAmount > 0 ? formatVnd(order.codAmount) : "Đã thanh toán"}
              </span>
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200">
            <table className="panel-data-table panel-data-table--stone w-full text-sm text-stone-800">
              <thead className="text-xs uppercase tracking-wide text-stone-600">
                <tr>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Màu / Size</th>
                  <th className="px-4 py-3 text-center">SL</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium text-stone-900">
                      {item.productName}
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {item.color} · Size {item.size}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-stone-700">
                      x{item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {order.note && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <strong>Ghi chú:</strong> {order.note}
            </p>
          )}
          {order.deliveryFailReason && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
              <strong>Kết quả giao hàng:</strong> {order.deliveryFailReason}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-stone-100 bg-stone-50 px-6 py-4 sm:flex-row sm:justify-end">
          {canFail ? (
            <button
              type="button"
              disabled={acting}
              onClick={() => setFailOpen(true)}
              className="cursor-pointer rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
            >
              Báo giao thất bại
            </button>
          ) : null}
          {canAccept ? (
            <button
              type="button"
              disabled={acting}
              onClick={() =>
                void runAction(() => shipperOrderService.acceptOrder(order.id))
              }
              className="cursor-pointer rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              Xác nhận nhận hàng
            </button>
          ) : null}
          {canStart ? (
            <button
              type="button"
              disabled={acting}
              onClick={() =>
                void runAction(() => shipperOrderService.startDelivery(order.id))
              }
              className="cursor-pointer rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              Bắt đầu giao hàng
            </button>
          ) : null}
          {canComplete ? (
            <button
              type="button"
              disabled={acting}
              onClick={() =>
                void runAction(() =>
                  shipperOrderService.completeDelivery(order.id),
                )
              }
              className="cursor-pointer rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              Giao thành công
            </button>
          ) : null}
        </div>
      </div>

      {failOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
          onClick={() => setFailOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-stone-900">
              Báo giao thất bại
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Nhập lý do để admin xử lý giao lại hoặc hoàn hàng.
            </p>
            <textarea
              value={failNote}
              onChange={(e) => setFailNote(e.target.value)}
              rows={4}
              className="mt-3 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-700/20"
              placeholder="Khách không nghe máy, sai địa chỉ..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFailOpen(false)}
                className="cursor-pointer rounded-xl border border-stone-200 px-4 py-2 text-sm text-stone-700"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={acting || failNote.trim().length < 5}
                onClick={() =>
                  void runAction(async () => {
                    await shipperOrderService.failDelivery(order.id, {
                      note: failNote.trim(),
                    });
                    setFailOpen(false);
                    setFailNote("");
                  })
                }
                className="cursor-pointer rounded-xl bg-rose-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                Gửi báo cáo
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ShipperOrderDetailPage;
