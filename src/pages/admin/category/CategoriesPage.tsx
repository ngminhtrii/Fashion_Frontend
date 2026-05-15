import React, { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { categoryApi } from "../../../repositories/category.repository";
import { uploadBannerFile } from "../../../repositories/homepage-settings.repository";
import { categoryPublicApi } from "../../../repositories/category-public.repository";
import {
  CATEGORY_TYPE_LABELS,
  type CategoryType,
} from "../../../repositories/mock-admin-data.repository";
import AddCategoryPage from "./AddCategories";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";

interface Category {
  id: string;
  name: string;
  slug: string;
  type: CategoryType;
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

const TYPE_OPTIONS: { value: CategoryType; label: string }[] = [
  { value: "clothing", label: "Quần áo" },
  { value: "footwear", label: "Giày dép" },
  { value: "headwear", label: "Nón / Mũ" },
  { value: "bag", label: "Túi xách" },
  { value: "belt", label: "Thắt lưng" },
];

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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
        <h2 className="mb-6 text-center text-xl font-bold tracking-tight text-slate-900">
          Cập nhật danh mục
        </h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="edit-cat-name"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          <div>
            <label
              htmlFor="edit-cat-type"
              className="block text-sm font-medium text-slate-700"
            >
              Loại danh mục
            </label>
            <select
              id="edit-cat-type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Loại danh mục quyết định tập size phù hợp khi tạo biến thể sản
              phẩm.
            </p>
          </div>
          <div>
            <label
              htmlFor="edit-cat-desc"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-2 block w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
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

const ListCategoriesPage: React.FC = () => {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<CategoryType | "">("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [deletedCategories, setDeletedCategories] = useState<Category[]>([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [bannerCategory, setBannerCategory] = useState<Category | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilterType("");
  };

  const sourceList = showDeleted ? deletedCategories : categories;

  const filteredCategories = useMemo(
    () =>
      sourceList.filter((cat) => {
        const matchText = cat.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const matchType = filterType ? cat.type === filterType : true;
        return matchText && matchType;
      }),
    [sourceList, searchQuery, filterType],
  );

  const isListEmpty = sourceList.length === 0;
  const hasActiveFilters = Boolean(searchQuery.trim()) || filterType !== "";
  const isFilterEmpty =
    filteredCategories.length === 0 &&
    sourceList.length > 0 &&
    hasActiveFilters;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteCategory = async (id: string) => {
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
    setActionError(null);
    try {
      await categoryApi.updateStatus(id, { is_active: isActive });
      fetchCategories();
    } catch {
      setActionError("Cập nhật trạng thái danh mục thất bại.");
    }
  };

  return (
    <div className="min-h-full w-full bg-slate-50/80 font-sans">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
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
            <tbody className="divide-y divide-slate-100">
              {filteredCategories.map((category) => (
                <tr
                  key={category.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 text-sm font-medium text-slate-900 sm:px-4">
                    {category.name}
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    <TypeBadge type={category.type} />
                  </td>
                  <td className="max-w-md px-3 py-3 text-slate-600 sm:px-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]"
                      title={category.description}
                    >
                      {category.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center sm:px-4">
                    {category.deletedAt ? (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-600/10">
                        Đã xóa
                      </span>
                    ) : category.isActive ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/10">
                        Hoạt động
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-600/15">
                        Không hoạt động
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
