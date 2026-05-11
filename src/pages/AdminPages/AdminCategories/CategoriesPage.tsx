import React, { useState, useEffect } from "react";
import { IoIosSearch } from "react-icons/io";
import { categoryApi } from "../../../services/CategoryService";
import {
  CATEGORY_TYPE_LABELS,
  type CategoryType,
} from "../../../services/mockAdminData";
import AddCategoryPage from "./AddCategories";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";

interface Category {
  id: string;
  name: string;
  slug: string;
  type: CategoryType;
  description: string;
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
    clothing: "bg-blue-100 text-blue-700",
    footwear: "bg-orange-100 text-orange-700",
    headwear: "bg-purple-100 text-purple-700",
    bag: "bg-yellow-100 text-yellow-700",
    belt: "bg-gray-100 text-gray-700",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[type] || "bg-gray-100 text-gray-600"}`}
    >
      {CATEGORY_TYPE_LABELS[type] || type}
    </span>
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
      onSuccess();
      onClose();
    } catch {
      setError("Cập nhật danh mục thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-300 bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md relative text-black">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-2xl"
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-6 text-center">
          Cập nhật Danh Mục
        </h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-black">
              Tên Danh Mục
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black">
              Loại danh mục
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Loại danh mục quyết định tập size phù hợp khi tạo biến thể sản
              phẩm.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-black">
              Mô Tả
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
            />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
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

  const filteredCategories = (
    showDeleted ? deletedCategories : categories
  ).filter((cat) => {
    const matchText = cat.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchType = filterType ? cat.type === filterType : true;
    return matchText && matchType;
  });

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
    <div className="p-6 w-full font-sans">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight leading-snug">
          Danh Sách Danh Mục
        </h2>
        {!isSearchVisible ? (
          <button
            onClick={() => setIsSearchVisible(true)}
            className="flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 px-5 py-2 rounded-3xl shadow transition-colors font-medium"
          >
            <IoIosSearch className="text-xl text-gray-500" />
            <span>Tìm kiếm</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2 w-full max-w-md">
            <IoIosSearch
              onClick={() => {
                setIsSearchVisible(false);
                setSearchQuery("");
              }}
              className="text-gray-400 cursor-pointer text-xl"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên..."
              className="w-full px-4 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        )}
      </div>

      {/* Filter by type */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setFilterType("")}
          className={`px-3 py-1 rounded-full text-xs font-medium border transition ${filterType === "" ? "bg-gray-700 text-white border-gray-700" : "bg-white text-gray-600 border-gray-300 hover:border-gray-500"}`}
        >
          Tất cả
        </button>
        {TYPE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilterType(opt.value)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${filterType === opt.value ? "bg-gray-700 text-white border-gray-700" : "bg-white text-gray-600 border-gray-300 hover:border-gray-500"}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-4">
        <button
          onClick={() => setShowDeleted(false)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${!showDeleted ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-blue-600"}`}
        >
          Đang hoạt động
        </button>
        <button
          onClick={() => setShowDeleted(true)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${showDeleted ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-blue-600"}`}
        >
          Đã xóa
        </button>
        {!showDeleted && (
          <button
            className="ml-auto px-4 py-2 bg-slate-500 text-white rounded-3xl font-medium"
            onClick={() => setShowAddCategory(true)}
          >
            Thêm Danh Mục
          </button>
        )}
      </div>

      {showAddCategory && (
        <AddCategoryPage
          handleClose={() => setShowAddCategory(false)}
          onSuccess={fetchCategories}
        />
      )}
      {editingCategory && (
        <EditCategoryModal
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
          onSuccess={fetchCategories}
        />
      )}

      {actionError && (
        <div
          className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {actionError}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto overflow-y-visible shadow rounded-lg">
        <table className="min-w-full bg-white rounded-md overflow-hidden border text-[13px]">
          <thead className="bg-gray-50 text-gray-700 text-xs font-semibold uppercase">
            <tr>
              <th className="py-2.5 px-3 text-left border-b">Tên Danh Mục</th>
              <th className="py-2.5 px-3 text-left border-b">Loại</th>
              <th className="py-2.5 px-3 text-left border-b">Mô Tả</th>
              <th className="py-2.5 px-3 text-center border-b">Trạng Thái</th>
              <th className="py-2.5 px-3 text-center border-b">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.map((category) => {
              return (
                <tr key={category.id} className="hover:bg-gray-50 border-t">
                  <td className="px-3 py-2.5 text-xs font-medium">
                    {category.name}
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    <TypeBadge type={category.type} />
                  </td>
                  <td className="px-3 py-2.5 text-xs max-w-xs truncate">
                    {category.description}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {category.deletedAt ? (
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
                        Đã xóa
                      </span>
                    ) : category.isActive ? (
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                        Hoạt động
                      </span>
                    ) : (
                      <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-semibold">
                        Không hoạt động
                      </span>
                    )}
                  </td>
                  <td
                    className="px-3 py-2.5"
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
                                  label: "Xóa",
                                  tone: "danger",
                                  onClick: () =>
                                    handleDeleteCategory(category.id),
                                },
                                {
                                  label: category.isActive
                                    ? "Tắt"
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
              );
            })}
            {filteredCategories.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-gray-400 text-sm"
                >
                  Không có danh mục nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListCategoriesPage;
