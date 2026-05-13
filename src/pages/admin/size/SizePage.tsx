import React, { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { sizeApi } from "../../../repositories/size.repository";
import {
  CATEGORY_TYPE_LABELS,
  type CategoryType,
} from "../../../repositories/mock-admin-data.repository";
import AddSize from "./AddSixe";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";

interface Size {
  id: string;
  value: number;
  description: string;
  type: CategoryType;
  deletedAt: string | null;
  deletedBy: string | { id: string; name?: string } | null;
  createdAt: string;
  updatedAt: string;
}

const TYPE_OPTIONS: { value: CategoryType; label: string }[] = Object.entries(
  CATEGORY_TYPE_LABELS,
).map(([value, label]) => ({ value: value as CategoryType, label }));

const TypeBadge: React.FC<{ type: CategoryType }> = ({ type }) => {
  const colors: Record<CategoryType, string> = {
    clothing: "bg-blue-100 text-blue-800 ring-blue-600/10",
    footwear: "bg-orange-100 text-orange-900 ring-orange-600/15",
    headwear: "bg-purple-100 text-purple-800 ring-purple-600/10",
    bag: "bg-amber-100 text-amber-900 ring-amber-600/15",
    belt: "bg-slate-100 text-slate-800 ring-slate-600/10",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        colors[type] || "bg-slate-100 text-slate-700 ring-slate-600/10"
      }`}
    >
      {CATEGORY_TYPE_LABELS[type] || type}
    </span>
  );
};

const EditSizeModal: React.FC<{
  size: Size;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ size, onClose, onSuccess }) => {
  const [value, setValue] = useState<number>(size.value);
  const [sizeType, setSizeType] = useState<CategoryType>(size.type);
  const [description, setDescription] = useState(size.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await sizeApi.update(size.id, { value, description, type: sizeType });
      onSuccess();
      onClose();
    } catch {
      setError("Cập nhật size thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 cursor-pointer rounded-lg p-1.5 text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          aria-label="Đóng"
        >
          ×
        </button>
        <h2 className="mb-6 text-center text-xl font-bold tracking-tight text-slate-900">
          Cập nhật kích thước
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="edit-size-type"
              className="block text-sm font-medium text-slate-700"
            >
              Loại sản phẩm
            </label>
            <select
              id="edit-size-type"
              value={sizeType}
              onChange={(e) => setSizeType(e.target.value as CategoryType)}
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              required
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="edit-size-value"
              className="block text-sm font-medium text-slate-700"
            >
              Giá trị size (số)
            </label>
            <input
              id="edit-size-value"
              type="number"
              step="0.5"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              required
            />
          </div>
          <div>
            <label
              htmlFor="edit-size-desc"
              className="block text-sm font-medium text-slate-700"
            >
              Mô tả đầy đủ
            </label>
            <input
              id="edit-size-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: M – Ngực 92-96cm, Eo 74-78cm"
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              required
            />
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang cập nhật..." : "Cập nhật"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SizePage: React.FC = () => {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<CategoryType | "">("");
  const [sizes, setSizes] = useState<Size[]>([]);
  const [deletedSizes, setDeletedSizes] = useState<Size[]>([]);
  const [showAddSize, setShowAddSize] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editingSize, setEditingSize] = useState<Size | null>(null);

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

  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilterType("");
  };

  const sourceList = showDeleted ? deletedSizes : sizes;

  const filteredSizes = useMemo(
    () =>
      sourceList.filter((size) => {
        const matchText =
          size.value.toString().includes(searchQuery) ||
          size.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchType = filterType ? size.type === filterType : true;
        return matchText && matchType;
      }),
    [sourceList, searchQuery, filterType],
  );

  const isListEmpty = sourceList.length === 0;
  const hasActiveFilters = Boolean(searchQuery.trim()) || filterType !== "";
  const isFilterEmpty =
    filteredSizes.length === 0 && sourceList.length > 0 && hasActiveFilters;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteSize = async (_id: string) => {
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
    <div className="min-h-full w-full bg-slate-50/80 font-sans">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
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

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterType("")}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
              filterType === ""
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Tất cả
          </button>
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilterType(opt.value)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                filterType === opt.value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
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
          />
        )}
        {editingSize && (
          <EditSizeModal
            size={editingSize}
            onClose={() => setEditingSize(null)}
            onSuccess={fetchSizes}
          />
        )}

        <div className="overflow-x-auto overflow-y-visible rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-[13px] text-slate-800">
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
            <tbody className="divide-y divide-slate-100">
              {filteredSizes.map((size) => (
                <tr
                  key={size.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-slate-900 sm:px-4">
                    {size.value}
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    <TypeBadge type={size.type} />
                  </td>
                  <td className="max-w-md px-3 py-3 text-slate-600 sm:px-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]"
                      title={size.description}
                    >
                      {size.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center sm:px-4">
                    {size.deletedAt ? (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-600/10">
                        Đã xóa
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/10">
                        Hoạt động
                      </span>
                    )}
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
                                  label: "Sửa",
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
                            Thử từ khóa khác hoặc đổi bộ lọc loại.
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
      </div>
    </div>
  );
};

export default SizePage;
