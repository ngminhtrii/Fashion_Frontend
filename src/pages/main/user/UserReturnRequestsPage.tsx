import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import type { ReturnRequest } from "../../../models/order/return-request.model";
import { userOrderService } from "../../../repositories/order.repository";
import { toast } from "react-toastify";
import { FaCalendarAlt, FaClipboardList, FaInfoCircle, FaUndo } from "react-icons/fa";
import {
  RETURN_REASON_LABEL,
  RETURN_REQUEST_STATUS_LABEL,
  RETURN_REQUEST_WINDOW_DAYS,
} from "../../../constants/return-reason";
import { extractPaginatedList } from "../../../utils/extract-paginated-list";

const UserReturnRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [trackingDraft, setTrackingDraft] = useState<Record<string, string>>({});
  const [trackingSaving, setTrackingSaving] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await userOrderService.getUserReturnRequests();
      const list = extractPaginatedList<ReturnRequest>(res.data.data);
      setRequests(list);
    } catch {
      setRequests([]);
      toast.error("Không thể tải danh sách yêu cầu trả hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRequests();
  }, []);

  const filtered = requests.filter(
    (r) => statusFilter === "all" || r.status === statusFilter,
  );

  const statusTabs = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "completed", label: "Hoàn tất" },
    { key: "rejected", label: "Từ chối" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-yellow-700 bg-yellow-100";
      case "approved":
        return "text-blue-700 bg-blue-100";
      case "completed":
        return "text-green-700 bg-green-100";
      case "rejected":
        return "text-red-700 bg-red-100";
      default:
        return "text-gray-700 bg-gray-100";
    }
  };

  const saveTracking = async (requestId: string) => {
    const value = (trackingDraft[requestId] ?? "").trim();
    if (value.length < 3) {
      toast.warn("Nhập mã vận đơn gửi trả (ít nhất 3 ký tự)");
      return;
    }
    setTrackingSaving(requestId);
    try {
      await userOrderService.updateReturnTracking(requestId, {
        customerReturnTracking: value,
      });
      toast.success("Đã lưu mã vận đơn");
      await fetchRequests();
    } catch {
      /* axios toast */
    } finally {
      setTrackingSaving(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 p-10">
          <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <FaUndo className="text-amber-600" />
            Yêu cầu trả hàng
          </h1>

          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="flex border-b flex-wrap">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-6 py-4 font-medium transition-colors ${
                    statusFilter === tab.key
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <FaInfoCircle className="text-amber-600 text-lg mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">
                  Chính sách trả hàng sau khi nhận
                </h3>
                <ul className="text-sm text-amber-900/90 space-y-1">
                  <li>
                    • Chỉ áp dụng đơn <strong>đã giao thành công</strong> trong{" "}
                    {RETURN_REQUEST_WINDOW_DAYS} ngày
                  </li>
                  <li>• Admin duyệt → bạn gửi hàng về kho và nhập mã vận đơn</li>
                  <li>
                    • Sau khi kho xác nhận, hệ thống ghi nhận hoàn tiền (chuyển
                    khoản ngoài hệ thống)
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
              <p className="mt-2">Đang tải...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8">
              <FaClipboardList className="text-gray-400 text-6xl mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {statusFilter === "all"
                  ? "Bạn chưa có yêu cầu trả hàng nào."
                  : "Không có yêu cầu ở bộ lọc này."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((request) => (
                <div
                  key={request.id}
                  className="bg-white shadow-md p-6 rounded-lg border-l-4 border-l-amber-500"
                >
                  <div className="flex justify-between items-start mb-4 gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">
                        Đơn hàng: {request.order.code}
                      </h2>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusColor(
                          request.status,
                        )}`}
                      >
                        {RETURN_REQUEST_STATUS_LABEL[request.status] ??
                          request.status}
                      </span>
                    </div>
                    <div className="text-right text-sm text-gray-500 shrink-0">
                      <div className="flex items-center gap-1 justify-end mb-1">
                        <FaCalendarAlt />
                        <span>Gửi yêu cầu:</span>
                      </div>
                      <span>
                        {new Date(request.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Thông tin đơn
                      </h3>
                      <ReturnOrderSummary
                        orderTotal={request.order.totalAfterDiscountAndShipping}
                        orderStatus={request.order.status}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Lý do trả
                      </h3>
                      <p className="text-sm font-medium text-gray-800 mb-1">
                        {RETURN_REASON_LABEL[request.reasonCategory] ??
                          request.reasonCategory}
                      </p>
                      <div className="bg-gray-50 p-3 rounded border text-sm text-gray-700">
                        {request.description}
                      </div>
                    </div>
                  </div>

                  {request.status === "approved" && (
                    <div className="mt-4 pt-4 border-t">
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Mã vận đơn gửi trả
                      </h3>
                      {request.customerReturnTracking ? (
                        <p className="text-sm text-gray-800 font-mono bg-gray-50 px-3 py-2 rounded border">
                          {request.customerReturnTracking}
                        </p>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                            placeholder="Mã vận đơn / đơn vị vận chuyển"
                            value={
                              trackingDraft[request.id] ??
                              request.customerReturnTracking ??
                              ""
                            }
                            onChange={(e) =>
                              setTrackingDraft((prev) => ({
                                ...prev,
                                [request.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => void saveTracking(request.id)}
                            disabled={trackingSaving === request.id}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
                          >
                            {trackingSaving === request.id
                              ? "Đang lưu..."
                              : "Lưu mã"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {request.adminResponse && (
                    <div className="mt-4 pt-4 border-t">
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Phản hồi cửa hàng
                      </h3>
                      <div className="bg-blue-50 border border-blue-200 p-3 rounded text-sm text-blue-800">
                        {request.adminResponse}
                      </div>
                      {request.resolvedAt && (
                        <p className="text-xs text-gray-500 mt-2">
                          Cập nhật:{" "}
                          {new Date(request.resolvedAt).toLocaleString("vi-VN")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function ReturnOrderSummary({
  orderTotal,
  orderStatus,
}: {
  orderTotal: number;
  orderStatus: string;
}) {
  return (
    <div className="space-y-1 text-sm text-gray-600">
      <p>
        <strong>Trạng thái:</strong> {orderStatus}
      </p>
      <p>
        <strong>Giá trị:</strong> {orderTotal.toLocaleString("vi-VN")}đ
      </p>
    </div>
  );
}

export default UserReturnRequestsPage;