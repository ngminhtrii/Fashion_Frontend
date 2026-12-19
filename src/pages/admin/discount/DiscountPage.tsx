import { useState, useEffect, useMemo } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { adminCouponService } from "../../../repositories/coupon.repository";
import AddDiscount from "./AddDiscount";
import EditDiscount from "./EditDiscount";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";
import type { Coupon } from "../../../models/coupon.model";
import type { Discount } from "../../../models/discount.model";
import type { CouponLifecycleStatus } from "../../../models/request/coupon-list-query-request.model";

function formatDate(value: string) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString("vi-VN");
  }
  const [year, month, day] = value.split("-");
  if (year && month && day) return `${day}/${month}/${year}`;
  return value;
}

function formatVnd(value: number) {
  return `${value.toLocaleString("vi-VN")}đ`;
}

function statusLabel(status: string) {
  if (status === "active") return "Đang hoạt động";
  if (status === "expired") return "Hết hạn";
  if (status === "archived") return "Lưu trữ";
  return "Ngừng hoạt động";
}

const DiscountPage = () => {
  const confirm = useConfirm();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editDiscount, setEditDiscount] = useState<Discount | null>(null);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const fetchDiscounts = async () => {
    try {
      const res = await adminCouponService.getAllCoupons();
      const payload = res.data;
      if (!payload?.success || !Array.isArray(payload.data)) {
        setDiscounts([]);
        return;
      }
      setDiscounts(
        payload.data.map((c) => {
          const row = c as Coupon & { _id?: string };
          return {
            id: row.id || row._id || "",
            code: row.code ?? "",
            description: row.description ?? "",
            type: row.type,
            value: row.value,
            maxDiscount: row.maxDiscount,
            minOrderValue: row.minOrderValue,
            startDate: row.startDate ? row.startDate.slice(0, 10) : "",
            endDate: row.endDate ? row.endDate.slice(0, 10) : "",
            maxUses: row.maxUses ?? 0,
            currentUses: row.currentUses ?? 0,
            status: row.status,
            isPublic: Boolean(row.isPublic),
            imageUrl: row.imageUrl ?? null,
          };
        }),
      );
    } catch {
      setDiscounts([]);
    }
  };

  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const filteredDiscounts = useMemo(
    () =>
      discounts.filter(
        (d) =>
          d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.description.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [discounts, searchQuery],
  );

  const isListEmpty = discounts.length === 0;
  const isFilterEmpty =
    filteredDiscounts.length === 0 &&
    discounts.length > 0 &&
    searchQuery.trim();

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredDiscounts);

  const handleEditDiscount = (discount: Discount) => {
    setEditDiscount(discount);
    setShowEdit(true);
  };

  const handleDeleteDiscount = async (discount: Discount) => {
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Bạn có chắc chắn muốn xóa coupon "${discount.code}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    setActionError(null);
    try {
      await adminCouponService.deleteCoupon(discount.id);
      fetchDiscounts();
    } catch {
      setActionError("Xóa coupon thất bại.");
    }
  };

  const handleUpdateStatus = async (
    discount: Discount,
    status: CouponLifecycleStatus,
  ) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Cập nhật trạng thái coupon "${discount.code}"?`,
      confirmLabel: "Cập nhật",
    });
    if (!ok) return;
    setActionError(null);
    try {
      await adminCouponService.updateCouponStatus(discount.id, status);
      fetchDiscounts();
    } catch {
      setActionError("Cập nhật trạng thái thất bại.");
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách coupon
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-2xl lg:shrink-0">
            {!isSearchVisible ? (
              <button
                type="button"
                onClick={toggleSearchVisibility}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                <IoIosSearch className="text-lg text-slate-500" aria-hidden />
                Tìm kiếm
              </button>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md">
                <button
                  type="button"
                  onClick={handleBack}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-200/80 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  aria-label="Đóng tìm kiếm"
                >
                  <IoIosSearch className="text-xl" aria-hidden />
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Tìm theo mã hoặc mô tả..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:bg-slate-950 sm:ml-0"
            >
              Thêm coupon
            </button>
          </div>
        </div>

        {actionError && (
          <div
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {actionError}
          </div>
        )}

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
          <table className="panel-data-table min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-20 px-3 py-3 align-middle sm:px-4">Ảnh</th>
                <th className="min-w-[180px] px-3 py-3 align-middle sm:px-4">
                  Mã coupon
                </th>
                <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                  Giá trị
                </th>
                <th className="min-w-[140px] px-3 py-3 align-middle sm:px-4">
                  Đơn tối thiểu
                </th>
                <th className="min-w-[160px] px-3 py-3 align-middle sm:px-4">
                  Thời hạn
                </th>
                <th className="w-28 px-3 py-3 text-center align-middle sm:px-4">
                  Lượt dùng
                </th>
                <th className="w-40 px-3 py-3 align-middle sm:px-4">
                  Trạng thái
                </th>
                <th className="w-32 px-3 py-3 text-center align-middle sm:px-4">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((discount) => (
                <tr
                  key={discount.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 align-top sm:px-4">
                    {discount.imageUrl ? (
                      <img
                        src={discount.imageUrl}
                        alt={`Ảnh mã ${discount.code}`}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[10px] text-slate-400">
                        Trống
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 align-top sm:px-4">
                    <p className="font-medium text-slate-900">{discount.code}</p>
                    {discount.description ? (
                      <p
                        className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500"
                        title={discount.description}
                      >
                        {discount.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                    <p>
                      {discount.type === "percent"
                        ? `${discount.value}%`
                        : formatVnd(discount.value)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {discount.type === "percent"
                        ? discount.maxDiscount
                          ? `Tối đa ${formatVnd(discount.maxDiscount)}`
                          : "Phần trăm"
                        : "Số tiền cố định"}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top tabular-nums text-slate-700 sm:px-4">
                    {discount.minOrderValue > 0
                      ? formatVnd(discount.minOrderValue)
                      : "Không yêu cầu"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 align-top text-slate-700 sm:px-4">
                    {formatDate(discount.startDate)} –{" "}
                    {formatDate(discount.endDate)}
                  </td>
                  <td className="px-3 py-3 text-center align-top tabular-nums text-slate-700 sm:px-4">
                    {discount.currentUses}/{discount.maxUses}
                  </td>
                  <td className="px-3 py-3 align-top text-slate-700 sm:px-4">
                    <p>{statusLabel(discount.status)}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {discount.isPublic ? "Công khai" : "Riêng tư"}
                    </p>
                  </td>
                  <td
                    className="px-3 py-3 align-top sm:px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-center">
                      <AdminRowActionMenu
                        items={[
                          {
                            label: "Cập nhật",
                            onClick: () => handleEditDiscount(discount),
                          },
                          ...(discount.status === "expired" ||
                          discount.status === "archived"
                            ? []
                            : [
                                {
                                  label:
                                    discount.status === "active"
                                      ? "Ngừng hoạt động"
                                      : "Kích hoạt",
                                  onClick: () =>
                                    handleUpdateStatus(
                                      discount,
                                      discount.status === "active"
                                        ? "inactive"
                                        : "active",
                                    ),
                                },
                              ]),
                          {
                            label: "Xóa",
                            tone: "danger",
                            onClick: () => handleDeleteDiscount(discount),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDiscounts.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      {isFilterEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Không tìm thấy coupon
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm.
                          </p>
                          <button
                            type="button"
                            onClick={handleBack}
                            className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                          >
                            Xóa tìm kiếm
                          </button>
                        </>
                      ) : isListEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Chưa có coupon nào
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Tạo coupon đầu tiên để áp dụng cho đơn hàng.
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowAdd(true)}
                            className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                          >
                            Thêm coupon
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
          <AdminPagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      {showAdd && (
        <AddDiscount
          handleClose={() => {
            setShowAdd(false);
            fetchDiscounts();
          }}
        />
      )}

      {showEdit && editDiscount && (
        <EditDiscount
          discount={editDiscount}
          handleClose={() => {
            setShowEdit(false);
            setEditDiscount(null);
            fetchDiscounts();
          }}
        />
      )}
    </div>
  );
};

export default DiscountPage;
