import React, { useEffect, useState, useCallback } from "react";
import { HiOutlineSearch } from "react-icons/hi";
import { adminOrderService } from "../../../repositories/order.repository";
import type { CancelRequest } from "../../../models/order/cancel-request.model";

const CancelRequestList: React.FC = () => {
  const [requests, setRequests] = useState<CancelRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "" | "pending" | "approved" | "rejected"
  >("");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminOrderService.getCancelRequests({
        limit: 50,
        status: statusFilter || undefined,
      });
      setRequests(res.data.data.cancelRequests || []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const handleApprove = async (id: string) => {
    try {
      await adminOrderService.processCancelRequest(id, {
        status: "approved",
        adminResponse: "Chấp nhận yêu cầu hủy đơn",
      });
      await fetchRequests();
    } catch {
      /* toast từ axios */
    }
  };

  const handleReject = async (id: string) => {
    try {
      await adminOrderService.processCancelRequest(id, {
        status: "rejected",
        adminResponse: "Từ chối yêu cầu hủy đơn",
      });
      await fetchRequests();
    } catch {
      /* toast từ axios */
    }
  };

  const filteredRequests = requests.filter(
    (req) =>
      req.order.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.user.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const orderRowStatusLabel = (s: string) =>
    s === "pending"
      ? "Chờ xác nhận"
      : s === "confirmed"
        ? "Đã xác nhận"
        : s === "processing"
          ? "Xử lý"
          : s === "shipping"
            ? "Đang giao"
            : s === "completed"
              ? "Hoàn thành"
              : s === "cancelled"
                ? "Đã hủy"
                : s === "refunded"
                  ? "Hoàn tiền"
                  : s === "delivered"
                    ? "Hoàn thành"
                    : s;

  const paymentShortLabel = (ps: string) =>
    ps === "paid"
      ? "Đã TT"
      : ps === "failed"
        ? "Thất bại"
        : ps === "unpaid" || ps === "pending"
          ? "Chưa TT"
          : ps === "refunded"
            ? "Hoàn tiền"
            : ps === "partial_refund"
              ? "Hoàn một phần"
              : ps;

  const statusLabel = (s: string) =>
    s === "pending"
      ? "Chờ duyệt"
      : s === "approved"
        ? "Đã chấp nhận"
        : s === "rejected"
          ? "Đã từ chối"
          : s;

  const statusClass = (s: string) => {
    if (s === "pending")
      return "bg-amber-50 text-amber-900 ring-1 ring-amber-200";
    if (s === "approved")
      return "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200";
    if (s === "rejected")
      return "bg-rose-50 text-rose-900 ring-1 ring-rose-200";
    return "bg-slate-50 text-slate-700 ring-1 ring-slate-200";
  };

  return (
    <div className="w-full min-w-0 space-y-4 font-sans text-slate-900">
      <h2 className="sr-only">Yêu cầu hủy đơn</h2>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <HiOutlineSearch
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Mã đơn, tên hoặc email…"
            className="w-full cursor-text rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition-shadow duration-200 placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            aria-label="Tìm yêu cầu hủy"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="cancel-status" className="text-sm text-slate-600">
            Trạng thái
          </label>
          <select
            id="cancel-status"
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition-colors duration-200 hover:border-slate-300"
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "" | "pending" | "approved" | "rejected",
              )
            }
            value={statusFilter}
          >
            <option value="">Tất cả</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã chấp nhận</option>
            <option value="rejected">Đã từ chối</option>
          </select>
        </div>
      </div>

      <div className="max-w-full min-w-0 overflow-hidden rounded-xl border border-slate-200">
        <div className="max-w-full min-w-0 overflow-x-auto">
          <table className="min-w-[640px] w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Mã đơn</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Lý do</th>
                <th className="px-4 py-3">TT đơn / Thanh toán</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Phản hồi</th>
                <th className="px-4 py-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10">
                    <div className="mx-auto max-w-md space-y-2 motion-reduce:animate-none">
                      <div className="h-3 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
                      <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
                    </div>
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    Không có yêu cầu phù hợp.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr
                    key={req._id}
                    className="transition-colors duration-150 hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-800">
                      {req.order.code}
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      <div className="font-medium">{req.user.name}</div>
                      <div className="text-xs text-slate-500">
                        {req.user.email}
                      </div>
                      {req.user.phone ? (
                        <div className="text-xs text-slate-500">
                          {req.user.phone}
                        </div>
                      ) : null}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs leading-relaxed text-slate-600">
                      {req.reason}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      <div>{orderRowStatusLabel(req.order.status)}</div>
                      <div className="mt-0.5 text-slate-500">
                        {req.order.payment.method} ·{" "}
                        {paymentShortLabel(req.order.payment.paymentStatus)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass(req.status)}`}
                      >
                        {statusLabel(req.status)}
                      </span>
                    </td>
                    <td className="max-w-[160px] px-4 py-3 text-xs text-slate-600">
                      {req.adminResponse || "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {req.status === "pending" ? (
                        <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
                          <button
                            type="button"
                            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors duration-200 hover:bg-emerald-700"
                            onClick={() => void handleApprove(req._id)}
                          >
                            Duyệt
                          </button>
                          <button
                            type="button"
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors duration-200 hover:bg-slate-50"
                            onClick={() => void handleReject(req._id)}
                          >
                            Từ chối
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CancelRequestList;
