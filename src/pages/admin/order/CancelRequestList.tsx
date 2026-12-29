import React, { useEffect, useState, useCallback } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { HiOutlineInbox } from "react-icons/hi2";
import { adminOrderService } from "../../../repositories/order.repository";
import type { CancelRequest } from "../../../models/order/cancel-request.model";
import { orderStatusLabel } from "../../../constants/order-status";
import AdminPagination from "../../../components/Admin/AdminPagination";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import { useAdminPagination } from "../../../hooks/useAdminPagination";
import { extractPaginatedList } from "../../../utils/extract-paginated-list";
import { normalizeUserCancelRequest } from "../../../utils/normalize-user-cancel-request";

interface CancelRequestListProps {
  searchQuery?: string;
}

const CancelRequestList: React.FC<CancelRequestListProps> = ({
  searchQuery = "",
}) => {
  const confirm = useConfirm();
  const [requests, setRequests] = useState<CancelRequest[]>([]);
  const [loading, setLoading] = useState(false);
  // const [statusFilter, setStatusFilter] = useState<
  //   "" | "pending" | "approved" | "rejected"
  // >("");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminOrderService.getCancelRequests({
        limit: 50,
        // status: statusFilter || undefined,
      });
      const rows = extractPaginatedList(res.data?.data);
      setRequests(
        rows.map((row) =>
          normalizeUserCancelRequest(row as Record<string, unknown>),
        ),
      );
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
      title: "Xác nhận duyệt",
      message: "Chấp nhận yêu cầu hủy đơn này?",
      confirmLabel: "Duyệt",
    });
    if (!ok) return;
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
    const ok = await confirm({
      title: "Xác nhận từ chối",
      message: "Từ chối yêu cầu hủy đơn này?",
      confirmLabel: "Từ chối",
      tone: "danger",
    });
    if (!ok) return;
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

  const filteredRequests = requests.filter((req) => {
    const q = searchQuery.toLowerCase();
    const code = (req.order?.code ?? "").toLowerCase();
    const name = (req.user?.name ?? "").toLowerCase();
    const email = (req.user?.email ?? "").toLowerCase();
    return code.includes(q) || name.includes(q) || email.includes(q);
  });

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredRequests);

  const orderRowStatusLabel = (s: string) => orderStatusLabel(s);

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

  return (
    <div className="w-full min-w-0">
      {/*
        id="cancel-status"
        className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm"
        onChange={(e) =>
          setStatusFilter(
            e.target.value as "" | "pending" | "approved" | "rejected",
          )
        }
        value={statusFilter}
      >
        <option value="">Tất cả trạng thái</option>
        <option value="pending">Chờ duyệt</option>
        <option value="approved">Đã chấp nhận</option>
        <option value="rejected">Đã từ chối</option>
      </select>
      */}

      <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="panel-data-table min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-3 py-3 align-middle sm:px-4">
                  Mã đơn
                </th>
                <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                  Khách hàng
                </th>
                <th className="min-w-[180px] px-3 py-3 align-middle sm:px-4">
                  Lý do
                </th>
                <th className="min-w-[160px] px-3 py-3 align-middle sm:px-4">
                  Đơn / Thanh toán
                </th>
                <th className="w-40 px-3 py-3 align-middle sm:px-4">
                  Trạng thái
                </th>
                <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                  Phản hồi
                </th>
                <th className="w-32 px-3 py-3 text-center align-middle sm:px-4">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      Đang tải...
                    </p>
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      <p className="text-sm font-medium text-slate-900">
                        Không có yêu cầu hủy đơn
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Các yêu cầu sẽ hiển thị tại đây khi khách gửi.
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
                    <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-xs tabular-nums text-slate-500 sm:px-4">
                      {req.order?.code ?? "—"}
                    </td>
                    <td className="px-3 py-3 align-top sm:px-4">
                      <p className="text-sm font-medium text-slate-900">
                        {req.user.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {req.user.email}
                      </p>
                    </td>
                    <td className="max-w-xs px-3 py-3 align-top text-slate-600 sm:px-4">
                      <p className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]">
                        {req.reason}
                      </p>
                    </td>
                    <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                      <p>{orderRowStatusLabel(req.order?.status ?? "")}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {req.order?.payment?.method ?? "—"} ·{" "}
                        {paymentShortLabel(
                          req.order?.payment?.paymentStatus ?? "unpaid",
                        )}
                      </p>
                    </td>
                    <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                      {statusLabel(req.status)}
                    </td>
                    <td className="px-3 py-3 align-top text-slate-600 sm:px-4">
                      {req.adminResponse || "—"}
                    </td>
                    <td
                      className="px-3 py-3 align-top sm:px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex justify-center">
                        {req.status === "pending" ? (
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
                        ) : (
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

export default CancelRequestList;
