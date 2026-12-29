import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import OrderCard from "./components/OrderCard";
import CancelOrderModal from "./components/CancelOrderModal";
import RepayOrderModal from "./components/RepayOrderModal";
import type { OrderItem } from "../../../models/order/order-item.model";
import type { Order } from "../../../models/order/order.model";
import type { OrderQuery } from "../../../models/request/order-query-request.model";
import type { OrdersListApiBody } from "../../../models/response/orders-list-api-body.model";
import type { OrdersResponse } from "../../../models/response/orders-response.model";
import { getErrorMessage } from "../../../utils/errorHandler";
import { userOrderService } from "../../../repositories/order.repository";
import {
  computeOrderListStatsFromOrders,
  filterOrdersByStatusTab,
  normalizeOrderListApiRow,
} from "../../../utils/normalize-order-list-api";
import toast from "react-hot-toast";
import {
  ORDER_STATUS,
  orderStatusLabel,
  orderStatusStyle,
} from "../../../constants/order-status";

function getOrderLineItems(
  order: Order & { items?: OrderItem[] },
): OrderItem[] {
  if (Array.isArray(order.orderItems)) return order.orderItems;
  if (Array.isArray(order.items)) return order.items;
  return [];
}

const UserManageOrder: React.FC = () => {
  const navigate = useNavigate();
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pending: 0,
    confirmed: 0,
    shipping: 0,
    delivered: 0,
    failed: 0,
    cancelled: 0,
    total: 0,
  });
  const [activeTab, setActiveTab] = useState<string>("all");
  const [cancelLoading, setCancelLoading] = useState<string | null>(null);
  const [repayLoading, setRepayLoading] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedOrderForCancel, setSelectedOrderForCancel] =
    useState<Order | null>(null);
  const [showRepayModal, setShowRepayModal] = useState(false);
  const [selectedOrderForRepay, setSelectedOrderForRepay] =
    useState<Order | null>(null);

  const displayedOrders = useMemo(
    () => filterOrdersByStatusTab(allOrders, activeTab),
    [allOrders, activeTab],
  );

  const loadAllOrders = async () => {
    setLoading(true);
    try {
      const query: OrderQuery = {
        page: 1,
        limit: 50,
      };

      const res = await userOrderService.getOrders(query);
      const body = res.data as OrdersResponse | OrdersListApiBody;
      const rawList =
        "orders" in body && Array.isArray(body.orders)
          ? body.orders
          : "data" in body && Array.isArray(body.data)
            ? body.data
            : [];
      const normalized = rawList.map((row) => normalizeOrderListApiRow(row));
      setAllOrders(normalized);
      const statsFromApi =
        "stats" in body && body.stats && typeof body.stats === "object"
          ? body.stats
          : undefined;
      setStats(
        statsFromApi && "delivered" in statsFromApi
          ? {
              pending: Number(statsFromApi.pending ?? 0),
              confirmed: Number(statsFromApi.confirmed ?? 0),
              shipping: Number(statsFromApi.shipping ?? 0),
              delivered: Number(statsFromApi.delivered ?? 0),
              failed: Number(
                (statsFromApi as { failed?: number }).failed ?? 0,
              ),
              cancelled: Number(statsFromApi.cancelled ?? 0),
              total: Number(statsFromApi.total ?? normalized.length),
            }
          : computeOrderListStatsFromOrders(normalized),
      );
    } catch {
      setAllOrders([]);
      setStats({
        pending: 0,
        confirmed: 0,
        shipping: 0,
        delivered: 0,
        failed: 0,
        cancelled: 0,
        total: 0,
      });
      toast.error("Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAllOrders();
  }, []);

  const handleCancelOrder = async (orderId: string) => {
    const order = allOrders.find((o) => (o._id ?? o.id) === orderId);
    if (!order) return;

    setSelectedOrderForCancel(order);
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async (reason: string) => {
    if (!selectedOrderForCancel) return;

    setCancelLoading(selectedOrderForCancel._id ?? selectedOrderForCancel.id);
    try {
      const response = await userOrderService.cancelOrder(
        selectedOrderForCancel._id ?? selectedOrderForCancel.id,
        {
          reason: reason,
        },
      );

      if (response.data && response.data.success) {
        toast.success(
          response.data.message ||
            "Yêu cầu hủy đơn hàng đã được gửi thành công",
          {
            duration: 5000,
          },
        );
      }

      void loadAllOrders();
      setShowCancelModal(false);
      setSelectedOrderForCancel(null);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setCancelLoading(null);
    }
  };

  const handleCloseCancelModal = () => {
    if (cancelLoading) return;
    setShowCancelModal(false);
    setSelectedOrderForCancel(null);
  };

  const handleRepayOrder = async (orderId: string) => {
    const order = allOrders.find((o) => (o._id ?? o.id) === orderId);
    if (!order) return;

    setSelectedOrderForRepay(order);
    setShowRepayModal(true);
  };

  const handleConfirmRepay = async () => {
    if (!selectedOrderForRepay) return;

    setRepayLoading(selectedOrderForRepay._id ?? selectedOrderForRepay.id);
    try {
      const response = await userOrderService.repayOrder(
        selectedOrderForRepay._id ?? selectedOrderForRepay.id,
      );
      if (response.data.data.paymentUrl) {
        window.location.href = response.data.data.paymentUrl;
      } else {
        toast.success("Đã gửi yêu cầu thanh toán lại");
        void loadAllOrders();
      }
      setShowRepayModal(false);
      setSelectedOrderForRepay(null);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setRepayLoading(null);
    }
  };

  const handleCloseRepayModal = () => {
    if (repayLoading) return;
    setShowRepayModal(false);
    setSelectedOrderForRepay(null);
  };

  const getStatusColor = (status: string) => orderStatusStyle(status);

  const getStatusText = (status: string) => orderStatusLabel(status);

  const canCancelOrder = (order: Order) => {
    const cancelable: string[] = [
      ORDER_STATUS.PENDING,
      ORDER_STATUS.CONFIRMED,
      ORDER_STATUS.PREPARING,
    ];
    return cancelable.includes(order.status) && !order.hasCancelRequest;
  };

  const canRepayOrder = (order: Order) => {
    if (order.payment?.method !== "VNPAY") return false;
    const ps = order.payment?.paymentStatus;
    if (order.status === "pending" && ps === "pending") return true;
    if (
      order.status === "cancelled" &&
      ps != null &&
      ["failed", "pending", "unpaid"].includes(ps)
    )
      return true;
    return false;
  };

  const handleViewDetail = (orderId: string) => {
    navigate(`/user-order/${orderId}`);
  };

  const statusTabs = [
    { key: "all", label: "Tất cả", count: stats.total },
    { key: ORDER_STATUS.PENDING, label: "Chờ xác nhận", count: stats.pending },
    {
      key: `${ORDER_STATUS.CONFIRMED},${ORDER_STATUS.PREPARING}`,
      label: "Đã xác nhận",
      count: stats.confirmed,
    },
    {
      key: `${ORDER_STATUS.AWAITING_SHIPPER},${ORDER_STATUS.PICKED_UP},${ORDER_STATUS.DELIVERING}`,
      label: "Đang giao",
      count: stats.shipping,
    },
    { key: ORDER_STATUS.DELIVERED, label: "Giao thành công", count: stats.delivered },
    {
      key: `${ORDER_STATUS.DELIVERY_FAILED},${ORDER_STATUS.AWAITING_RETRY},${ORDER_STATUS.AWAITING_RETURN}`,
      label: "Giao thất bại",
      count: stats.failed,
    },
    {
      key: `${ORDER_STATUS.CANCELLED},${ORDER_STATUS.REFUNDED}`,
      label: "Đã hủy",
      count: stats.cancelled,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 p-10">
          <h1 className="text-3xl font-bold mb-6">Quản lý đơn hàng</h1>

          {/* Tab filter */}
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="flex overflow-x-auto border-b">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-6 py-4 font-medium transition-colors ${
                    activeTab === tab.key
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2">Đang tải...</p>
            </div>
          ) : displayedOrders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {allOrders.length === 0
                  ? "Không có đơn hàng nào."
                  : "Không có đơn ở trạng thái này."}
              </p>
            </div>
          ) : (
            displayedOrders.map((order) => (
              <div
                key={order._id ?? order.id}
                className="bg-white shadow-md p-6 rounded-lg mb-6"
              >
                {/* Header đơn hàng */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Mã đơn hàng: {order.code}
                    </h2>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusColor(
                        order.status,
                      )}`}
                    >
                      {getStatusText(order.status)}
                    </span>
                  </div>

                  {/* Nút hành động */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewDetail(order._id ?? order.id)}
                      className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                      Xem chi tiết
                    </button>

                    {canCancelOrder(order) && (
                      <button
                        onClick={() => handleCancelOrder(order._id ?? order.id)}
                        disabled={cancelLoading === (order._id ?? order.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {cancelLoading === (order._id ?? order.id)
                          ? "Đang xử lý..."
                          : "Hủy đơn"}
                      </button>
                    )}

                    {canRepayOrder(order) && (
                      <button
                        onClick={() => handleRepayOrder(order._id ?? order.id)}
                        disabled={repayLoading === (order._id ?? order.id)}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {repayLoading === (order._id ?? order.id)
                          ? "Đang xử lý..."
                          : "Thanh toán lại"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Thông tin đơn hàng */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-gray-700">
                      <strong>Người đặt:</strong> {order.shippingAddress?.name}
                    </p>
                    <p className="text-gray-700">
                      <strong>SĐT:</strong> {order.shippingAddress?.phone}
                    </p>
                    <p className="text-gray-700">
                      <strong>Địa chỉ:</strong> {order.shippingAddress?.detail},{" "}
                      {order.shippingAddress?.ward},{" "}
                      {order.shippingAddress?.district},{" "}
                      {order.shippingAddress?.province}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-700">
                      <strong>Thanh toán:</strong> {order.payment?.method}
                    </p>
                    <p className="text-gray-700">
                      <strong>Khuyến mãi:</strong>{" "}
                      {order.couponDetail?.code
                        ? `${
                            order.couponDetail.code
                          } (-${order.discount?.toLocaleString()}đ)`
                        : "Không"}
                    </p>
                    <p className="text-gray-700">
                      <strong>Thời gian:</strong>{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                    {order.shipper?.name && (
                      <p className="text-gray-700">
                        <strong>Shipper:</strong> {order.shipper.name}
                        {order.shipper.phone ? ` · ${order.shipper.phone}` : ""}
                      </p>
                    )}
                    {order.deliveryFailReason && (
                      <p className="text-rose-700">
                        <strong>Kết quả giao hàng:</strong>{" "}
                        {order.deliveryFailReason}
                      </p>
                    )}
                    {order.hasCancelRequest && (
                      <p className="text-orange-600 font-medium">
                        ⚠️ Có yêu cầu hủy đang chờ xử lý
                      </p>
                    )}
                  </div>
                </div>

                {/* Danh sách sản phẩm */}
                <div className="border-t pt-4">
                  {getOrderLineItems(order).map((item, idx, arr) => (
                    <div key={item._id ?? item.id ?? idx}>
                      <OrderCard
                        name={item.productName}
                        quantity={item.quantity}
                        price={item.price}
                        image={item.image}
                        size={item.size?.value}
                        sizeDescription={item.size?.description}
                        color={item.variant?.color?.name}
                      />
                      {idx < arr.length - 1 && (
                        <hr className="my-4 border-gray-300" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Tổng cộng */}
                <div className="flex justify-end mt-4 pt-4 border-t">
                  <p className="text-lg font-bold text-red-600">
                    Tổng cộng:{" "}
                    {order.totalAfterDiscountAndShipping?.toLocaleString()}đ
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cancel Order Modal */}
      <CancelOrderModal
        isOpen={showCancelModal}
        onClose={handleCloseCancelModal}
        onConfirm={handleConfirmCancel}
        orderCode={selectedOrderForCancel?.code || ""}
        loading={!!cancelLoading}
      />

      {/* Repay Order Modal */}
      <RepayOrderModal
        isOpen={showRepayModal}
        onClose={handleCloseRepayModal}
        onConfirm={handleConfirmRepay}
        orderCode={selectedOrderForRepay?.code || ""}
        orderAmount={selectedOrderForRepay?.totalAfterDiscountAndShipping || 0}
        loading={!!repayLoading}
      />
    </div>
  );
};

export default UserManageOrder;
