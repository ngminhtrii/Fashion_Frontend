import React, { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox, HiOutlineXMark } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { sizeApi } from "../../../repositories/size.repository";
import { categoryApi } from "../../../repositories/category.repository";
import { categoryTypeLabel } from "../../../repositories/mock-admin-data.repository";
import AddSize from "./AddSixe";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";
import { getApiErrorMessage } from "../../../utils/api-error";

interface Size {
  id: string;
  value: string;
  description: string;
  type: string;
  deletedAt: string | null;
  deletedBy: string | { id: string; name?: string } | null;
  createdAt: string;
  updatedAt: string;
}

const EditSizeModal: React.FC<{
  size: Size;
  categoryTypes: string[];
  onClose: () => void;
  onSuccess: () => void;
}> = ({ size, categoryTypes, onClose, onSuccess }) => {
  const [value, setValue] = useState(size.value);
  const [sizeType, setSizeType] = useState(size.type);
  const [description, setDescription] = useState(size.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();
  const editCategoryTypes = useMemo(() => {
    const hasCurrentType = categoryTypes.some(
      (type) => type.toLowerCase() === size.type.trim().toLowerCase(),
    );
    return hasCurrentType || !size.type.trim()
      ? categoryTypes
      : [size.type, ...categoryTypes];
  }, [categoryTypes, size.type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi kích thước ${value}?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await sizeApi.update(size.id, { value: value.trim(), description, type: sizeType });
      onSuccess();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Cập nhật size thất bại!"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-size-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="edit-size-title"
              className="text-sm font-semibold text-slate-800"
            >
              Cập nhật kích thước
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-500">
              {size.value}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Đóng"
          >
            <HiOutlineXMark className="h-5 w-5" aria-hidden />
          </button>
        </header>
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="edit-size-type"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Loại sản phẩm
              </label>
              <select
                id="edit-size-type"
                value={sizeType}
                onChange={(e) => setSizeType(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                required
              >
                {editCategoryTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === size.type &&
                    !categoryTypes.some(
                      (categoryType) =>
                        categoryType.toLowerCase() === type.toLowerCase(),
                    )
                      ? `${type} (hiện tại)`
                      : type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="edit-size-value"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Giá trị size
              </label>
              <input
                id="edit-size-value"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                required
              />
            </div>
            <div>
              <label
                htmlFor="edit-size-desc"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Mô tả
              </label>
              <input
                id="edit-size-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                required
              />
            </div>
            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}
          </div>
          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SizePage: React.FC = () => {
  const confirm = useConfirm();
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sizes, setSizes] = useState<Size[]>([]);
  const [deletedSizes, setDeletedSizes] = useState<Size[]>([]);
  const [showAddSize, setShowAddSize] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editingSize, setEditingSize] = useState<Size | null>(null);
  const [categoryTypes, setCategoryTypes] = useState<string[]>([]);
  const [categoryTypesLoading, setCategoryTypesLoading] = useState(true);
  const [categoryTypesError, setCategoryTypesError] = useState<string | null>(
    null,
  );

  const fetchSizes = async () => {
    try {
      const res = await sizeApi.getAll();
      setSizes((res.data.data as Size[]) || []);
    } catch {
      setSizes([]);
    }
  };

  const fetchDeletedSizes = async () => {
    try {
      const res = await sizeApi.getDeleted();
      setDeletedSizes((res.data.data as Size[]) || []);
    } catch {
      setDeletedSizes([]);
    }
  };

  useEffect(() => {
    if (showDeleted) fetchDeletedSizes();
    else fetchSizes();
  }, [showDeleted]);

  useEffect(() => {
    let cancelled = false;
    const fetchCategoryTypes = async () => {
      try {
        const res = await categoryApi.getAll({ limit: 100 });
        const categories = Array.isArray(res.data.data)
          ? (res.data.data as { type?: unknown }[])
          : [];
        const uniqueTypes = new Map<string, string>();
        categories.forEach((category) => {
          if (typeof category.type !== "string") return;
          const type = category.type.trim();
          if (type && !uniqueTypes.has(type.toLowerCase())) {
            uniqueTypes.set(type.toLowerCase(), type);
          }
        });
        if (!cancelled) {
          setCategoryTypes(
            Array.from(uniqueTypes.values()).sort((left, right) =>
              left.localeCompare(right, "vi"),
            ),
          );
          setCategoryTypesError(null);
        }
      } catch {
        if (!cancelled) {
          setCategoryTypesError(
            "Không tải được loại danh mục. Hãy tải lại trang rồi thử lại.",
          );
        }
      } finally {
        if (!cancelled) setCategoryTypesLoading(false);
      }
    };

    void fetchCategoryTypes();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const handleClearFilters = () => {
    setSearchQuery("");
  };

  const sourceList = showDeleted ? deletedSizes : sizes;

  const filteredSizes = useMemo(
    () =>
      sourceList.filter(
        (size) =>
          size.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
          size.description.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [sourceList, searchQuery],
  );

  const isListEmpty = sourceList.length === 0;
  const hasActiveFilters = Boolean(searchQuery.trim());
  const isFilterEmpty =
    filteredSizes.length === 0 && sourceList.length > 0 && hasActiveFilters;

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredSizes);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteSize = async (_id: string) => {
    const size = sourceList.find((item) => item.id === _id);
    const label = size ? `${size.value}` : "này";
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Bạn có chắc chắn muốn xóa kích thước ${label}?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await sizeApi.delete(_id);
      if (showDeleted) fetchDeletedSizes();
      else fetchSizes();
    } catch {
      // ignore
    }
  };

  const handleRestoreSize = async (_id: string) => {
    try {
      await sizeApi.restore(_id);
      fetchDeletedSizes();
      fetchSizes();
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách kích thước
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
                  placeholder="Giá trị hoặc mô tả..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
            {!showDeleted && (
              <button
                type="button"
                onClick={() => setShowAddSize(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:bg-slate-950 sm:ml-0"
              >
                Thêm kích thước
              </button>
            )}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setShowDeleted(false)}
            className={`cursor-pointer border-b-2 -mb-px px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              !showDeleted
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Đang hoạt động
          </button>
          <button
            type="button"
            onClick={() => setShowDeleted(true)}
            className={`cursor-pointer border-b-2 -mb-px px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              showDeleted
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Đã xóa
          </button>
        </div>

        {showAddSize && (
          <AddSize
            handleClose={() => setShowAddSize(false)}
            onSuccess={fetchSizes}
            categoryTypes={categoryTypes}
            categoryTypesLoading={categoryTypesLoading}
            categoryTypesError={categoryTypesError}
          />
        )}
        {editingSize && (
          <EditSizeModal
            size={editingSize}
            categoryTypes={categoryTypes}
            onClose={() => setEditingSize(null)}
            onSuccess={fetchSizes}
          />
        )}

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
          <table className="panel-data-table min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="min-w-[72px] px-3 py-3 sm:px-4">Giá trị</th>
                <th className="min-w-[100px] px-3 py-3 sm:px-4">Loại</th>
                <th className="min-w-[180px] px-3 py-3 sm:px-4">Mô tả</th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">
                  Trạng thái
                </th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((size) => (
                <tr
                  key={size.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-slate-900 sm:px-4">
                    {size.value}
                  </td>
                  <td className="px-3 py-3 text-slate-700 sm:px-4">
                    {categoryTypeLabel(size.type)}
                  </td>
                  <td className="max-w-md px-3 py-3 text-slate-600 sm:px-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]"
                      title={size.description}
                    >
                      {size.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-700 sm:px-4">
                    {size.deletedAt ? "Đã xóa" : "Hoạt động"}
                  </td>
                  <td
                    className="px-3 py-3 sm:px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-center">
                      <AdminRowActionMenu
                        items={
                          !showDeleted
                            ? [
                                {
                                  label: "Cập nhật",
                                  onClick: () => setEditingSize(size),
                                },
                                {
                                  label: "Xóa",
                                  tone: "danger",
                                  onClick: () => handleDeleteSize(size.id),
                                },
                              ]
                            : [
                                {
                                  label: "Khôi phục",
                                  tone: "success",
                                  onClick: () => handleRestoreSize(size.id),
                                },
                              ]
                        }
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSizes.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      {isFilterEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Không tìm thấy kích thước
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Thử từ khóa khác.
                          </p>
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                          >
                            Xóa bộ lọc
                          </button>
                        </>
                      ) : isListEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            {showDeleted
                              ? "Chưa có kích thước đã xóa"
                              : "Chưa có kích thước nào"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {showDeleted
                              ? "Các mục đã xóa sẽ hiển thị tại đây."
                              : "Tạo kích thước đầu tiên để dùng trong sản phẩm."}
                          </p>
                          {!showDeleted && (
                            <button
                              type="button"
                              onClick={() => setShowAddSize(true)}
                              className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                            >
                              Thêm kích thước
                            </button>
                          )}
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
    </div>
  );
};

export default SizePage;
