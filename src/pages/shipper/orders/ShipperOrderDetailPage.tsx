import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { shipperOrderService } from "../../../repositories/order.repository";
import { normalizeOrderListApiRow } from "../../../utils/normalize-order-list-api";
import { ORDER_STATUS } from "../../../constants/order-status";
import {
  mapOrderToShipperDelivery,
  SHIPPER_STATUS_LABEL,
  type ShipperDeliveryOrder,
} from "../mock-shipper-data";
import ShipperProofCameraDialog from "./ShipperProofCameraDialog";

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
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineNote, setDeclineNote] = useState("");
  const [proofAction, setProofAction] = useState<"pickup" | "delivery" | null>(
    null,
  );

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const res = await shipperOrderService.getOrderById(orderId);
      const payload = res.data as { data?: unknown };
      setOrder(
        mapOrderToShipperDelivery(normalizeOrderListApiRow(payload.data)),
      );
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const runAction = async (fn: () => Promise<unknown>) => {
    setActing(true);
    try {
      await fn();
      await loadOrder();
    } finally {
      setActing(false);
    }
  };

  const handleDeclineOrder = async () => {
    if (!order) return;
    setActing(true);
    try {
      await shipperOrderService.declineOrder(order.id, {
        note: declineNote.trim() || undefined,
      });
      setDeclineOpen(false);
      setDeclineNote("");
      navigate("/shipper/orders");
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
        <div className="w-full min-w-0 px-0 py-10 text-center text-sm text-slate-600">
          Đang tải đơn giao hàng...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
        <div className="w-full min-w-0 px-0 py-10 text-center">
          <p className="text-sm text-slate-600">Không tìm thấy đơn giao hàng.</p>
          <button
            type="button"
            onClick={() => navigate("/shipper/orders")}
            className="mt-4 cursor-pointer text-sm font-medium text-slate-900 hover:underline"
          >
            Quay lại danh sách
          </button>
        </div>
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
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {order.code}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {SHIPPER_STATUS_LABEL[order.status] || order.status} · Phân công
              lúc {formatDate(order.assignedAt)}
            </p>
          </div>
          <Link
            to="/shipper/orders"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50"
          >
            Danh sách đơn
          </Link>
        </div>

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-0 border-b border-slate-200 md:grid-cols-2">
            <section className="border-b border-slate-200 p-5 md:border-b-0 md:border-r">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Khách nhận hàng
              </h2>
              <p className="text-sm font-medium text-slate-900">
                {order.customerName}
              </p>
              <a
                href={`tel:${order.customerPhone}`}
                className="mt-1 inline-block text-sm text-slate-700 hover:underline"
              >
                {order.customerPhone}
              </a>
            </section>
            <section className="p-5">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Địa chỉ giao
              </h2>
              <p className="text-sm text-slate-800">{order.address}</p>
              <p className="mt-1 text-sm text-slate-500">
                {order.ward}, {order.district}
              </p>
            </section>
          </div>

          <div className="border-b border-slate-200 px-5 py-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Sản phẩm ({order.itemCount})
              </h2>
              <p className="text-sm text-slate-600">
                Tiền thu hộ:{" "}
                <span className="font-medium text-slate-900">
                  {formatVnd(order.codAmount)}
                </span>
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="panel-data-table w-full text-[13px] text-slate-800">
                <thead className="bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-3 py-3 sm:px-4">Sản phẩm</th>
                    <th className="px-3 py-3 sm:px-4">Màu / Size</th>
                    <th className="px-3 py-3 text-center sm:px-4">SL</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-3 font-medium text-slate-900 sm:px-4">
                        {item.productName}
                      </td>
                      <td className="px-3 py-3 text-slate-600 sm:px-4">
                        {item.color} · Size {item.size}
                      </td>
                      <td className="px-3 py-3 text-center text-slate-700 sm:px-4">
                        x{item.quantity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {order.note ? (
              <p className="mt-4 text-sm text-slate-700">
                <strong>Ghi chú:</strong> {order.note}
              </p>
            ) : null}
            {order.deliveryFailReason ? (
              <p className="mt-4 text-sm text-slate-700">
                <strong>Kết quả giao hàng:</strong> {order.deliveryFailReason}
              </p>
            ) : null}
            {order.pickupProofUrl || order.deliveryProofUrl ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {order.pickupProofUrl ? (
                  <figure>
                    <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Ảnh lấy hàng
                    </figcaption>
                    <img
                      src={order.pickupProofUrl}
                      alt="Ảnh xác nhận lấy hàng"
                      className="h-40 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  </figure>
                ) : null}
                {order.deliveryProofUrl ? (
                  <figure>
                    <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Ảnh giao hàng
                    </figcaption>
                    <img
                      src={order.deliveryProofUrl}
                      alt="Ảnh xác nhận giao hàng"
                      className="h-40 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  </figure>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end">
            {canFail ? (
              <button
                type="button"
                disabled={acting}
                onClick={() => setFailOpen(true)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:opacity-50"
              >
                Báo giao thất bại
              </button>
            ) : null}
            {canAccept ? (
              <>
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => setDeclineOpen(true)}
                  className="cursor-pointer rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors duration-200 hover:bg-rose-50 disabled:opacity-50"
                >
                  Từ chối đơn
                </button>
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => setProofAction("pickup")}
                  className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 disabled:opacity-50"
                >
                  Xác nhận nhận hàng
                </button>
              </>
            ) : null}
            {canStart ? (
              <button
                type="button"
                disabled={acting}
                onClick={() =>
                  void runAction(() =>
                    shipperOrderService.startDelivery(order.id),
                  )
                }
                className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 disabled:opacity-50"
              >
                Bắt đầu giao hàng
              </button>
            ) : null}
            {canComplete ? (
              <button
                type="button"
                disabled={acting}
                onClick={() => setProofAction("delivery")}
                className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 disabled:opacity-50"
              >
                Giao thành công
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <ShipperProofCameraDialog
        open={proofAction !== null}
        acting={acting}
        title={
          proofAction === "delivery"
            ? "Chụp ảnh giao hàng thành công"
            : "Chụp ảnh lấy hàng"
        }
        description="Bắt buộc có ảnh. Không có ảnh thì không thể xác nhận."
        confirmLabel={
          proofAction === "delivery" ? "Xác nhận giao thành công" : "Xác nhận lấy hàng"
        }
        onClose={() => {
          if (!acting) setProofAction(null);
        }}
        onConfirm={(file) => {
          if (!proofAction) return;
          const action = proofAction;
          void runAction(async () => {
            if (action === "pickup") {
              await shipperOrderService.acceptOrder(order.id, file);
            } else {
              await shipperOrderService.completeDelivery(order.id, file);
            }
            setProofAction(null);
          });
        }}
      />

      {failOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setFailOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-slate-900">
              Báo giao thất bại
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Nhập lý do để admin xử lý giao lại hoặc hoàn hàng.
            </p>
            <textarea
              value={failNote}
              onChange={(e) => setFailNote(e.target.value)}
              rows={4}
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-slate-300 focus:ring-2 focus:ring-slate-900/10"
              placeholder="Khách không nghe máy, sai địa chỉ..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFailOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
                className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Gửi báo cáo
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {declineOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setDeclineOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="decline-order-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="decline-order-title"
              className="text-lg font-semibold text-slate-900"
            >
              Từ chối nhận đơn
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Đơn sẽ được trả về trạng thái chuẩn bị để cửa hàng phân công người giao hàng khác.
            </p>
            <label
              htmlFor="decline-order-note"
              className="mt-4 block text-sm font-medium text-slate-700"
            >
              Lý do (không bắt buộc)
            </label>
            <textarea
              id="decline-order-note"
              value={declineNote}
              onChange={(e) => setDeclineNote(e.target.value)}
              rows={3}
              maxLength={500}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-slate-300 focus:ring-2 focus:ring-slate-900/10"
              placeholder="Ví dụ: Không thể nhận đơn trong ca này"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                disabled={acting}
                onClick={() => setDeclineOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={acting}
                onClick={() =>
                  void handleDeclineOrder()
                }
                className="cursor-pointer rounded-xl border border-rose-700 bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
              >
                {acting ? "Đang xử lý..." : "Xác nhận từ chối"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ShipperOrderDetailPage;
