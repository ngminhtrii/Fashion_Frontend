import React, { useCallback, useEffect, useMemo, useState } from "react";
import { HiOutlineInbox, HiOutlineXMark } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";
import { productSetApi } from "../../../repositories/product-set.repository";
import type {
  ProductSetDetail,
  ProductSetSummary,
} from "../../../models/product-set.model";
import {
  PRODUCT_SET_SALE_STATUS_LABEL,
  PRODUCT_SET_SALE_STATUS_OPTIONS,
  type ProductSetSaleStatus,
} from "../../../constants/product-set-status";
import { formatProductSetPrice } from "../../../utils/product-set-display";
import ProductSetFormModal from "./ProductSetFormModal";

const resolveSaleStatus = (set: ProductSetSummary): ProductSetSaleStatus => {
  if (set.saleStatus) return set.saleStatus;
  return set.isActive ? "selling" : "paused";
};

const ProductSetPage: React.FC = () => {
  const [sets, setSets] = useState<ProductSetSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ProductSetDetail | null>(null);
  const [selectedSet, setSelectedSet] = useState<ProductSetSummary | null>(
    null,
  );
  const [showDelete, setShowDelete] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusForm, setStatusForm] =
    useState<ProductSetSaleStatus>("selling");
  const [statusSaving, setStatusSaving] = useState(false);

  const fetchSets = useCallback(async () => {
    setLoading(true);
    try {
      const { items } = await productSetApi.list({ limit: 200 });
      setSets(items);
    } catch {
      setSets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSets();
  }, [fetchSets]);

  const filteredSets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return sets;
    return sets.filter((set) =>
      [set.name, set.slug, set.description, set.brandNames]
        .filter(Boolean)
        .some((value) => (value ?? "").toLowerCase().includes(query)),
    );
  }, [sets, searchQuery]);

  const hasActiveFilters = Boolean(searchQuery.trim());
  const isListEmpty = sets.length === 0;
  const isFilterEmpty =
    filteredSets.length === 0 && sets.length > 0 && hasActiveFilters;

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredSets);

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = async (id: string) => {
    try {
      const detail = await productSetApi.getById(id);
      if (!detail) return;
      setEditing(detail);
      setShowForm(true);
    } catch {
      /* ignore */
    }
  };

  const openDeleteModal = (set: ProductSetSummary) => {
    setSelectedSet(set);
    setShowDelete(true);
  };

  const handleDelete = async () => {
    if (!selectedSet) return;
    try {
      await productSetApi.remove(selectedSet.id);
      setShowDelete(false);
      setSelectedSet(null);
      await fetchSets();
    } catch {
      /* ignore */
    }
  };

  const openStatusModal = (set: ProductSetSummary) => {
    setSelectedSet(set);
    setStatusForm(resolveSaleStatus(set));
    setShowStatusModal(true);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSet) return;
    setStatusSaving(true);
    try {
      await productSetApi.toggleStatus(selectedSet.id, statusForm);
      setShowStatusModal(false);
      setSelectedSet(null);
      await fetchSets();
    } catch {
      /* ignore */
    } finally {
      setStatusSaving(false);
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách SET đồ
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-2xl lg:shrink-0">
            <button
              type="button"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              onClick={openCreate}
            >
              Thêm SET đồ
            </button>
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-[minmax(260px,1fr)_auto]">
              <label className="relative block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Tìm kiếm
                </span>
                <IoIosSearch
                  className="pointer-events-none absolute bottom-3 left-3 text-lg text-slate-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 shadow-inner shadow-slate-100/70 transition-colors duration-200 hover:border-slate-300 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </label>
              <div className="flex items-end">
                <span className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-600 md:w-auto">
                  {filteredSets.length} SET đồ
                </span>
              </div>
            </div>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                Xóa bộ lọc
              </button>
            ) : null}
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center shadow-sm">
            <p className="text-sm font-medium text-slate-700">Đang tải...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="panel-data-table min-w-full text-[13px] text-slate-800">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Ảnh</th>
                    <th className="px-4 py-3">Tên SET đồ</th>
                    <th className="px-4 py-3">Thương hiệu</th>
                    <th className="px-4 py-3">Giá</th>
                    <th className="px-3 py-3 text-center">Số sản phẩm</th>
                    <th className="px-3 py-3 text-center">Trạng thái</th>
                    <th className="px-3 py-3 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedItems.map((set) => {
                    const status = resolveSaleStatus(set);
                    return (
                      <tr
                        key={set.id}
                        className="transition-colors duration-150 hover:bg-slate-50/90"
                      >
                        <td className="px-4 py-3">
                          <div className="h-14 w-12 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            {set.coverImageUrl ? (
                              <img
                                src={set.coverImageUrl}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p
                            className="line-clamp-2 text-sm font-medium text-slate-900"
                            title={set.name}
                          >
                            {set.name}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <span
                            className="block truncate"
                            title={set.brandNames || undefined}
                          >
                            {set.brandNames || "-"}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700">
                          <span
                            className="block max-w-full truncate"
                            title={formatProductSetPrice(set)}
                          >
                            {formatProductSetPrice(set)}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center text-slate-700">
                          {set.itemCount}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <button
                            type="button"
                            className="cursor-pointer text-slate-700 hover:underline focus:outline-none focus-visible:underline"
                            onClick={() => openStatusModal(set)}
                          >
                            {PRODUCT_SET_SALE_STATUS_LABEL[status]}
                          </button>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-center">
                            <AdminRowActionMenu
                              items={[
                                {
                                  label: "Cập nhật",
                                  onClick: () => void openEdit(set.id),
                                },
                                {
                                  label: "Xóa",
                                  tone: "danger",
                                  onClick: () => openDeleteModal(set),
                                },
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredSets.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-14 sm:px-6">
                        <div className="mx-auto flex max-w-md flex-col items-center text-center">
                          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                            <HiOutlineInbox className="h-6 w-6" aria-hidden />
                          </span>
                          {isFilterEmpty ? (
                            <>
                              <p className="text-sm font-medium text-slate-900">
                                Không tìm thấy SET đồ
                              </p>
                              <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50"
                              >
                                Xóa bộ lọc
                              </button>
                            </>
                          ) : isListEmpty ? (
                            <>
                              <p className="text-sm font-medium text-slate-900">
                                Chưa có SET đồ nào
                              </p>
                              <button
                                type="button"
                                onClick={openCreate}
                                className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800"
                              >
                                Thêm SET đồ
                              </button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ) : null}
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
        )}
      </div>

      {showForm ? (
        <ProductSetFormModal
          editing={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSuccess={() => void fetchSets()}
        />
      ) : null}

      {showDelete && selectedSet ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowDelete(false);
              setSelectedSet(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-800">
                Xác nhận xóa
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowDelete(false);
                  setSelectedSet(null);
                }}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Đóng"
              >
                <HiOutlineXMark className="h-5 w-5" aria-hidden />
              </button>
            </header>
            <div className="px-4 py-4">
              <p className="text-sm leading-relaxed text-slate-600">
                Bạn có chắc chắn muốn xóa SET đồ "{selectedSet.name}"?
              </p>
              <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowDelete(false);
                    setSelectedSet(null);
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="rounded-md border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {showStatusModal && selectedSet ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowStatusModal(false);
              setSelectedSet(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-800">
                  Cập nhật trạng thái
                </h2>
                <p className="mt-0.5 truncate text-sm text-slate-500">
                  {selectedSet.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowStatusModal(false);
                  setSelectedSet(null);
                }}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Đóng"
              >
                <HiOutlineXMark className="h-5 w-5" aria-hidden />
              </button>
            </header>
            <form onSubmit={handleStatusSubmit} className="px-4 py-4">
              <div className="space-y-2">
                {PRODUCT_SET_SALE_STATUS_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <input
                      type="radio"
                      name="saleStatus"
                      value={opt.value}
                      checked={statusForm === opt.value}
                      onChange={() => setStatusForm(opt.value)}
                      className="h-4 w-4 border-slate-300 text-slate-900 focus:ring-slate-900/20"
                    />
                    <span className="text-sm text-slate-700">{opt.label}</span>
                  </label>
                ))}
              </div>
              <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                  onClick={() => {
                    setShowStatusModal(false);
                    setSelectedSet(null);
                  }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={statusSaving}
                  className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {statusSaving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ProductSetPage;
