import React, { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox, HiOutlineXMark } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { categoryApi } from "../../../repositories/category.repository";
import { uploadBannerFile } from "../../../repositories/homepage-settings.repository";
import { categoryPublicApi } from "../../../repositories/category-public.repository";
import { categoryTypeLabel } from "../../../repositories/mock-admin-data.repository";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import AddCategoryPage from "./AddCategories";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";
import AdminPagination from "../../../components/admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";

interface Category {
  id: string;
  name: string;
  slug: string;
  type: string;
  description: string;
  bannerTitle?: string | null;
  bannerSubtitle?: string | null;
  bannerImageUrl?: string | null;
  isActive: boolean;
  deletedAt: string | null;
  deletedById: string | null;
  createdAt: string;
  updatedAt: string;
}

const CategoryBannerModal: React.FC<{
  category: Category;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ category, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    bannerTitle: category.bannerTitle ?? "",
    bannerSubtitle: category.bannerSubtitle ?? "",
    bannerImageUrl: category.bannerImageUrl ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu banner danh mục "${category.name}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await categoryApi.update(category.id, {
        bannerTitle: formData.bannerTitle,
        bannerSubtitle: formData.bannerSubtitle,
        bannerImageUrl: formData.bannerImageUrl,
      });
      categoryPublicApi.invalidateListCache();
      onSuccess();
      onClose();
    } catch {
      setError("Cập nhật banner thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 cursor-pointer rounded-lg p-1.5 text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          aria-label="Đóng"
        >
          ×
        </button>
        <h2 className="mb-1 text-center text-xl font-bold tracking-tight text-slate-900">
          Banner trang danh mục
        </h2>
        <p className="mb-6 text-center text-sm text-slate-500">
          {category.name}
        </p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="banner-cat-title"
              className="block text-sm font-medium text-slate-700"
            >
              Tiêu đề banner
            </label>
            <input
              id="banner-cat-title"
              type="text"
              name="bannerTitle"
              value={formData.bannerTitle}
              onChange={handleChange}
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          <div>
            <label
              htmlFor="banner-cat-sub"
              className="block text-sm font-medium text-slate-700"
            >
              Phụ đề banner
            </label>
            <input
              id="banner-cat-sub"
              type="text"
              name="bannerSubtitle"
              value={formData.bannerSubtitle}
              onChange={handleChange}
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          <div>
            <span className="block text-sm font-medium text-slate-700">
              Ảnh banner
            </span>
            <p className="mt-1 text-xs text-slate-500">
              Chỉ tải lên từ máy (jpg, png, webp). Ảnh được lưu qua máy chủ.
            </p>
            {formData.bannerImageUrl.trim() ? (
              <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src={formData.bannerImageUrl}
                  alt="Xem trước banner"
                  className="max-h-40 w-full object-cover"
                />
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">Chưa có ảnh.</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg,image/*"
                className="block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingBanner(true);
                  setError(null);
                  try {
                    const { url } = await uploadBannerFile(file);
                    setFormData((prev) => ({ ...prev, bannerImageUrl: url }));
                  } catch {
                    setError("Tải ảnh banner thất bại.");
                  } finally {
                    setUploadingBanner(false);
                    e.target.value = "";
                  }
                }}
              />
              {uploadingBanner && (
                <span className="text-xs text-slate-500">Đang tải ảnh...</span>
              )}
            </div>
            {formData.bannerImageUrl.trim() ? (
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, bannerImageUrl: "" }))
                }
                className="mt-2 text-xs font-medium text-slate-600 underline decoration-slate-400 underline-offset-2 hover:text-slate-900"
              >
                Gỡ ảnh (lưu banner để xóa ảnh trên trang)
              </button>
            ) : null}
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
              {loading ? "Đang lưu..." : "Lưu banner"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EditCategoryModal: React.FC<{
  category: Category;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ category, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: category.name,
    type: category.type,
    description: category.description,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi danh mục "${formData.name.trim() || category.name}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await categoryApi.update(category.id, formData);
      categoryPublicApi.invalidateListCache();
      onSuccess();
      onClose();
    } catch {
      setError("Cập nhật danh mục thất bại!");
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
        aria-labelledby="edit-category-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="edit-category-title"
              className="text-sm font-semibold text-slate-800"
            >
              Cập nhật danh mục
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-500">
              {category.name}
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
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
          onSubmit={handleSubmit}
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="edit-cat-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Tên danh mục
              </label>
              <input
                id="edit-cat-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label
                htmlFor="edit-cat-type"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Loại danh mục
              </label>
              <input
                id="edit-cat-type"
                type="text"
                name="type"
                value={formData.type}
                onChange={handleChange}
                placeholder="VD: Áo, Quần"
                required
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label
                htmlFor="edit-cat-desc"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Mô tả
              </label>
              <textarea
                id="edit-cat-desc"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className="block w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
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

const ListCategoriesPage: React.FC = () => {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [deletedCategories, setDeletedCategories] = useState<Category[]>([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [bannerCategory, setBannerCategory] = useState<Category | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const confirm = useConfirm();

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getAll();
      setCategories((res.data.data as Category[]) || []);
    } catch {
      setCategories([]);
    }
  };

  const fetchDeletedCategories = async () => {
    try {
      const res = await categoryApi.getDeleted();
      setDeletedCategories((res.data.data as Category[]) || []);
    } catch {
      setDeletedCategories([]);
    }
  };

  useEffect(() => {
    if (showDeleted) fetchDeletedCategories();
    else fetchCategories();
  }, [showDeleted]);

  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const sourceList = showDeleted ? deletedCategories : categories;

  const filteredCategories = useMemo(
    () =>
      sourceList.filter((cat) =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [sourceList, searchQuery],
  );

  const isListEmpty = sourceList.length === 0;
  const hasActiveFilters = Boolean(searchQuery.trim());
  const isFilterEmpty =
    filteredCategories.length === 0 &&
    sourceList.length > 0 &&
    hasActiveFilters;

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredCategories);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteCategory = async (id: string) => {
    const name = sourceList.find((item) => item.id === id)?.name ?? "này";
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Bạn có chắc chắn muốn xóa danh mục "${name}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    setActionError(null);
    try {
      await categoryApi.delete(id);
      if (showDeleted) await fetchDeletedCategories();
      else await fetchCategories();
    } catch {
      setActionError("Xóa danh mục thất bại.");
    }
  };

  const handleRestoreCategory = async (id: string) => {
    setActionError(null);
    try {
      await categoryApi.restore(id);
      fetchDeletedCategories();
      fetchCategories();
    } catch {
      setActionError("Khôi phục danh mục thất bại.");
    }
  };

  const handleUpdateStatus = async (id: string, isActive: boolean) => {
    const name = categories.find((item) => item.id === id)?.name ?? "này";
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: isActive
        ? `Bật danh mục "${name}"?`
        : `Ẩn danh mục "${name}"?`,
      confirmLabel: "Cập nhật",
    });
    if (!ok) return;
    setActionError(null);
    try {
      await categoryApi.updateStatus(id, { is_active: isActive });
      fetchCategories();
    } catch {
      setActionError("Cập nhật trạng thái danh mục thất bại.");
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách danh mục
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
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
            {!showDeleted && (
              <button
                type="button"
                onClick={() => setShowAddCategory(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:bg-slate-950 sm:ml-0"
              >
                Thêm danh mục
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
                <th className="min-w-[140px] px-3 py-3 sm:px-4">
                  Tên danh mục
                </th>
                <th className="min-w-[100px] px-3 py-3 sm:px-4">Loại</th>
                <th className="min-w-[180px] px-3 py-3 sm:px-4">Mô tả</th>
                <th className="w-36 px-3 py-3 text-center sm:px-4">
                  Trạng thái
                </th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((category) => (
                <tr
                  key={category.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 text-sm font-medium text-slate-900 sm:px-4">
                    {category.name}
                  </td>
                  <td className="px-3 py-3 text-slate-700 sm:px-4">
                    {categoryTypeLabel(category.type)}
                  </td>
                  <td className="max-w-md px-3 py-3 text-slate-600 sm:px-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]"
                      title={category.description}
                    >
                      {category.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-700 sm:px-4">
                    {category.deletedAt
                      ? "Đã xóa"
                      : category.isActive
                        ? "Hoạt động"
                        : "Không hoạt động"}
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
                                  onClick: () => setEditingCategory(category),
                                },
                                {
                                  label: "Banner",
                                  tone: "primary",
                                  onClick: () => setBannerCategory(category),
                                },
                                {
                                  label: "Xóa",
                                  tone: "danger",
                                  onClick: () =>
                                    handleDeleteCategory(category.id),
                                },
                                {
                                  label: category.isActive
                                    ? "Tắt hoạt động"
                                    : "Kích hoạt",
                                  onClick: () =>
                                    handleUpdateStatus(
                                      category.id,
                                      !category.isActive,
                                    ),
                                },
                              ]
                            : [
                                {
                                  label: "Khôi phục",
                                  tone: "success",
                                  onClick: () =>
                                    handleRestoreCategory(category.id),
                                },
                              ]
                        }
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      {isFilterEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Không tìm thấy danh mục
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Thử từ khóa khác.
                          </p>
                          <button
                            type="button"
                            onClick={handleClearSearch}
                            className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                          >
                            Xóa tìm kiếm
                          </button>
                        </>
                      ) : isListEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            {showDeleted
                              ? "Chưa có danh mục đã xóa"
                              : "Chưa có danh mục nào"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {showDeleted
                              ? "Các mục đã xóa sẽ hiển thị tại đây."
                              : "Tạo danh mục đầu tiên để phân loại sản phẩm."}
                          </p>
                          {!showDeleted && (
                            <button
                              type="button"
                              onClick={() => setShowAddCategory(true)}
                              className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                            >
                              Thêm danh mục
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

      {showAddCategory && (
        <AddCategoryPage
          handleClose={() => setShowAddCategory(false)}
          onSuccess={fetchCategories}
        />
      )}
      {editingCategory && (
        <EditCategoryModal
          key={editingCategory.id}
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
          onSuccess={fetchCategories}
        />
      )}
      {bannerCategory && (
        <CategoryBannerModal
          key={`banner-${bannerCategory.id}`}
          category={bannerCategory}
          onClose={() => setBannerCategory(null)}
          onSuccess={fetchCategories}
        />
      )}
    </div>
  );
};

export default ListCategoriesPage;
