import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";
import {
  getShipperOrderById,
  SHIPPER_STATUS_LABEL,
  SHIPPER_STATUS_STYLE,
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
  const order = orderId ? getShipperOrderById(orderId) : null;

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
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-stone-100 bg-stone-50 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled
            title="Sẽ kích hoạt khi nối API"
            className="cursor-not-allowed rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-400"
          >
            Báo giao thất bại
          </button>
          <button
            type="button"
            disabled
            title="Sẽ kích hoạt khi nối API"
            className="cursor-not-allowed rounded-xl bg-stone-300 px-4 py-2.5 text-sm font-medium text-stone-500"
          >
            Cập nhật trạng thái
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShipperOrderDetailPage;
