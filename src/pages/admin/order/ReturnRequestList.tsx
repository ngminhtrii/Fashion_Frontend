import React, { useEffect, useState, useCallback } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { HiOutlineInbox } from "react-icons/hi2";
import { adminOrderService } from "../../../repositories/order.repository";
import type { ReturnRequest } from "../../../models/order/return-request.model";
import { orderStatusLabel } from "../../../constants/order-status";
import {
  RETURN_REASON_LABEL,
  RETURN_REQUEST_STATUS_LABEL,
} from "../../../constants/return-reason";
import AdminPagination from "../../../components/Admin/AdminPagination";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import { useAdminPagination } from "../../../hooks/useAdminPagination";
import { extractPaginatedList } from "../../../utils/extract-paginated-list";
import { parseAdminReturnRequestsPayload } from "../../../utils/normalize-admin-return-request";

interface ReturnRequestListProps {
  searchQuery?: string;
}

const ReturnRequestList: React.FC<ReturnRequestListProps> = ({
  searchQuery = "",
}) => {
  const confirm = useConfirm();
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminOrderService.getReturnRequests({ limit: 50 });
      const raw = extractPaginatedList(res.data.data);
      setRequests(parseAdminReturnRequestsPayload(raw));
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const handleApprove = async (id: string) => {
    const ok = await confirm({
      title: "Duyệt trả hàng",
      message:
        "Duyệt yêu cầu? Khách sẽ gửi hàng về kho; sau khi nhận hàng bấm Hoàn tất.",
      confirmLabel: "Duyệt",
    });
    if (!ok) return;
    await adminOrderService.processReturnRequest(id, {
      status: "approved",
      adminResponse: "Đã duyệt yêu cầu trả hàng. Vui lòng gửi hàng về kho.",
    });
    await fetchRequests();
  };

  const handleReject = async (id: string) => {
    const ok = await confirm({
      title: "Từ chối",
      message: "Từ chối yêu cầu trả hàng này?",
      confirmLabel: "Từ chối",
      tone: "danger",
    });
    if (!ok) return;
    await adminOrderService.processReturnRequest(id, {
      status: "rejected",
      adminResponse: "Không đáp ứng điều kiện trả hàng.",
    });
    await fetchRequests();
  };

  const handleComplete = async (id: string) => {
    const ok = await confirm({
      title: "Hoàn tất trả hàng",
      message:
        "Xác nhận đã nhận lại hàng đạt điều kiện? Hệ thống ghi nhận hoàn tiền và hoàn kho.",
      confirmLabel: "Hoàn tất",
    });
    if (!ok) return;
    await adminOrderService.completeReturnRequest(id, {
      note: "Đã nhận hàng trả và ghi nhận hoàn tiền",
    });
    await fetchRequests();
  };

  const filteredRequests = requests.filter((req) => {
    const q = searchQuery.toLowerCase();
    const code = (req.order?.code ?? "").toLowerCase();
    const name = (req.user?.name ?? "").toLowerCase();
    const email = (req.user?.email ?? "").toLowerCase();
    return code.includes(q) || name.includes(q) || email.includes(q);
  });

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredRequests);

  const paymentShortLabel = (ps: string) =>
    ps === "paid"
      ? "Đã TT"
      : ps === "refunded"
        ? "Hoàn tiền"
        : "Chưa TT";

  return (
    <div className="w-full min-w-0">
      <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="panel-data-table min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-3 py-3 sm:px-4">Mã đơn</th>
                <th className="min-w-[140px] px-3 py-3 sm:px-4">Khách hàng</th>
                <th className="min-w-[160px] px-3 py-3 sm:px-4">Lý do / Mô tả</th>
                <th className="min-w-[120px] px-3 py-3 sm:px-4">Vận đơn trả</th>
                <th className="w-36 px-3 py-3 sm:px-4">Trạng thái</th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-14 text-center text-sm">
                    Đang tải...
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      <p className="text-sm font-medium text-slate-900">
                        Không có yêu cầu trả hàng
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                pagedItems.map((req) => (
                  <tr
                    key={req.id}
                    className="transition-colors duration-150 hover:bg-slate-50/90"
                  >
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-slate-500 sm:px-4">
                      {req.order?.code ?? "—"}
                      <p className="mt-0.5 font-sans text-[11px] text-slate-500">
                        {orderStatusLabel(req.order?.status ?? "")}
                      </p>
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <p className="text-sm font-medium text-slate-900">
                        {req.user?.name ?? "—"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {req.user?.email ?? ""}
                      </p>
                    </td>
                    <td className="max-w-xs px-3 py-3 sm:px-4">
                      <p className="text-xs font-medium text-slate-800">
                        {RETURN_REASON_LABEL[req.reasonCategory] ??
                          req.reasonCategory}
                      </p>
                      <p className="line-clamp-2 text-xs text-slate-600 mt-0.5">
                        {req.description}
                      </p>
                      {req.order.payment && (
                        <p className="text-[11px] text-slate-400 mt-1">
                          {req.order.payment.method} ·{" "}
                          {paymentShortLabel(req.order.payment.paymentStatus)}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600 sm:px-4">
                      {req.customerReturnTracking || "—"}
                    </td>
                    <td className="px-3 py-3 text-slate-700 sm:px-4">
                      {RETURN_REQUEST_STATUS_LABEL[req.status] ?? req.status}
                    </td>
                    <td
                      className="px-3 py-3 sm:px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex justify-center">
                        {req.status === "pending" && (
                          <AdminRowActionMenu
                            items={[
                              {
                                label: "Duyệt",
                                onClick: () => void handleApprove(req.id),
                              },
                              {
                                label: "Từ chối",
                                tone: "danger",
                                onClick: () => void handleReject(req.id),
                              },
                            ]}
                          />
                        )}
                        {req.status === "approved" && (
                          <AdminRowActionMenu
                            items={[
                              {
                                label: "Hoàn tất (nhận hàng)",
                                onClick: () => void handleComplete(req.id),
                              },
                            ]}
                          />
                        )}
                        {(req.status === "completed" ||
                          req.status === "rejected") && (
                          <span className="text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          disabled={loading}
        />
      </div>
    </div>
  );
};

export default ReturnRequestList;