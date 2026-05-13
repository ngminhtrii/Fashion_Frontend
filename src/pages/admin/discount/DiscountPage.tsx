import { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { discountApi } from "../../../repositories/discount.repository";
import AddDiscount from "./AddDiscount";
import EditDiscount from "./EditDiscount";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";
import {
  formatDateYmdForInput,
  toNumeric,
  type ServerCouponRecord,
} from "../../../repositories/coupon-normalize.repository";
import type { Discount } from "../../../models/discount.model";

const DiscountPage = () => {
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
      const res = await discountApi.getAllAdminCoupons();
      const payload = res.data as {
        success?: boolean;
        data?: (ServerCouponRecord & { _id?: string })[];
      };
      if (!payload?.success || !Array.isArray(payload.data)) {
        setDiscounts([]);
        return;
      }
      setDiscounts(
        payload.data.map((c) => ({
          id: c.id || c._id || "",
          code: c.code ?? "",
          description: c.description ?? "",
          type: c.type ?? "percent",
          value: toNumeric(c.value),
          maxDiscount:
            c.maxDiscount === null || c.maxDiscount === undefined
              ? undefined
              : toNumeric(c.maxDiscount),
          minOrderValue: toNumeric(c.minOrderValue),
          startDate: c.startDate ? formatDateYmdForInput(c.startDate) : "",
          endDate: c.endDate ? formatDateYmdForInput(c.endDate) : "",
          maxUses: c.maxUses ?? 0,
          currentUses: c.currentUses ?? 0,
          status: c.status ?? "",
          isPublic: Boolean(c.isPublic),
        })),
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

  const handleEditDiscount = (discount: Discount) => {
    setEditDiscount(discount);
    setShowEdit(true);
  };

  const handleDeleteDiscount = async (discount: Discount) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa coupon này?")) return;
    setActionError(null);
    try {
      await discountApi.deleteAdminCoupon(discount.id);
      fetchDiscounts();
    } catch {
      setActionError("Xóa coupon thất bại.");
    }
  };

  const handleUpdateStatus = async (discount: Discount, status: string) => {
    setActionError(null);
    try {
      await discountApi.updateAdminCouponStatus(discount.id, status);
      fetchDiscounts();
    } catch {
      setActionError("Cập nhật trạng thái thất bại.");
    }
  };

  return (
    <div className="min-h-full w-full bg-slate-50/80 font-sans">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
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

        <div className="overflow-x-auto overflow-y-visible rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="min-w-[100px] px-3 py-3 sm:px-4">Mã</th>
                <th className="min-w-[160px] px-3 py-3 sm:px-4">Mô tả</th>
                <th className="w-28 px-3 py-3 sm:px-4">Loại</th>
                <th className="w-24 px-3 py-3 text-center sm:px-4">Giá trị</th>
                <th className="w-28 px-3 py-3 text-center sm:px-4">
                  Giảm tối đa
                </th>
                <th className="w-28 px-3 py-3 text-center sm:px-4">
                  Đơn tối thiểu
                </th>
                <th className="w-28 px-3 py-3 text-center sm:px-4">Bắt đầu</th>
                <th className="w-28 px-3 py-3 text-center sm:px-4">Kết thúc</th>
                <th className="w-20 px-3 py-3 text-center sm:px-4">
                  Lượt dùng
                </th>
                <th className="w-16 px-3 py-3 text-center sm:px-4">Tối đa</th>
                <th className="w-36 px-3 py-3 text-center sm:px-4">
                  Trạng thái
                </th>
                <th className="w-24 px-3 py-3 text-center sm:px-4">
                  Công khai
                </th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDiscounts.map((discount) => (
                <tr
                  key={discount.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 text-sm font-medium text-slate-900 sm:px-4">
                    {discount.code}
                  </td>
                  <td className="max-w-xs px-3 py-3 text-slate-600 sm:px-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]"
                      title={discount.description}
                    >
                      {discount.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-600/10">
                      {discount.type === "percent" ? "Phần trăm" : "Cố định"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums text-slate-700 sm:px-4">
                    {discount.type === "percent"
                      ? `${discount.value}%`
                      : `${discount.value.toLocaleString()}đ`}
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums text-slate-600 sm:px-4">
                    {discount.type === "percent"
                      ? discount.maxDiscount?.toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums text-slate-600 sm:px-4">
                    {discount.minOrderValue.toLocaleString()}
                  </td>
                  <td className="px-3 py-3 text-center text-slate-600 sm:px-4">
                    {discount.startDate}
                  </td>
                  <td className="px-3 py-3 text-center text-slate-600 sm:px-4">
                    {discount.endDate}
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums text-slate-600 sm:px-4">
                    {discount.currentUses}
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums text-slate-600 sm:px-4">
                    {discount.maxUses}
                  </td>
                  <td className="px-3 py-3 text-center sm:px-4">
                    {discount.status === "active" ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/10">
                        Đang hoạt động
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-600/10">
                        Ngừng
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-center sm:px-4">
                    {discount.isPublic ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/10">
                        Có
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-600/10">
                        Không
                      </span>
                    )}
                  </td>
                  <td
                    className="px-3 py-3 sm:px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-center">
                      <AdminRowActionMenu
                        items={[
                          {
                            label: "Sửa",
                            onClick: () => handleEditDiscount(discount),
                          },
                          {
                            label: "Xóa",
                            tone: "danger",
                            onClick: () => handleDeleteDiscount(discount),
                          },
                          {
                            label:
                              discount.status === "active"
                                ? "Ngừng"
                                : "Kích hoạt",
                            onClick: () =>
                              handleUpdateStatus(
                                discount,
                                discount.status === "active"
                                  ? "inactive"
                                  : "active",
                              ),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDiscounts.length === 0 && (
                <tr>
                  <td colSpan={13} className="px-4 py-14 sm:px-6">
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
