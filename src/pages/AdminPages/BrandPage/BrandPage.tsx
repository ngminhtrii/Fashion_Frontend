import React, { useState, useEffect } from "react";
import { IoIosSearch } from "react-icons/io";
import { brandApi } from "../../../services/BrandService";
import AddBrand from "./AddBrand";
import BrandLogoManager from "./BrandLogoManager";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";

interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo?: {
    url: string;
    public_id: string;
  };
  isActive: boolean;
  deletedAt: string | null;
  deletedBy: string | { _id: string; name?: string } | null;
  createdAt: string;
  updatedAt: string;
}

type BrandApiItem = {
  id?: string;
  _id?: string;
  name?: string;
  slug?: string;
  description?: string;
  logoUrl?: string | null;
  logoPublicId?: string | null;
  logo?: { url?: string; public_id?: string };
  isActive?: boolean;
  is_active?: boolean;
  deletedAt?: string | null;
  deleted_at?: string | null;
  deletedBy?: string | { _id: string; name?: string } | null;
  deleted_by?: string | { _id: string; name?: string } | null;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
};

const normalizeBrand = (brand: BrandApiItem): Brand => {
  const logoUrl = brand?.logo?.url || brand?.logoUrl || null;
  return {
    id: brand?.id || brand?._id || "",
    name: brand?.name || "",
    slug: brand?.slug || "",
    description: brand?.description || "",
    logo: logoUrl
      ? {
          url: logoUrl,
          public_id: brand?.logo?.public_id || brand?.logoPublicId || "",
        }
      : undefined,
    isActive:
      typeof brand?.isActive === "boolean"
        ? brand.isActive
        : !!brand?.is_active,
    deletedAt: brand?.deletedAt || brand?.deleted_at || null,
    deletedBy: brand?.deletedBy || brand?.deleted_by || null,
    createdAt: brand?.createdAt || brand?.created_at || "",
    updatedAt: brand?.updatedAt || brand?.updated_at || "",
  };
};

const EditBrand: React.FC<{
  brand: Brand;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ brand, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: brand.name,
    description: brand.description,
  });
  const [loading, setLoading] = useState(false);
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
      await brandApi.update(brand.id, formData);
      onSuccess();
      onClose();
    } catch {
      setError("Cập nhật thương hiệu thất bại!");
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
          Cập nhật Thương Hiệu
        </h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-black">
              Tên Thương Hiệu
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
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
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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

const ListBrandsPage: React.FC = () => {
  const [isSearchVisible, setIsSearchVisible] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [brands, setBrands] = useState<Brand[]>([]);
  const [deletedBrands, setDeletedBrands] = useState<Brand[]>([]);
  const [showAddBrand, setShowAddBrand] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [showLogoManager, setShowLogoManager] = useState<Brand | null>(null);

  const fetchBrands = async () => {
    try {
      const res = await brandApi.getAll();
      setBrands(
        Array.isArray(res.data.data) ? res.data.data.map(normalizeBrand) : [],
      );
    } catch {
      setBrands([]);
    }
  };

  const fetchDeletedBrands = async () => {
    try {
      const res = await brandApi.getDeleted();
      setDeletedBrands(
        Array.isArray(res.data.data) ? res.data.data.map(normalizeBrand) : [],
      );
    } catch {
      setDeletedBrands([]);
    }
  };

  useEffect(() => {
    if (showDeleted) {
      fetchDeletedBrands();
    } else {
      fetchBrands();
    }
  }, [showDeleted]);

  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const filteredBrands = (showDeleted ? deletedBrands : brands).filter(
    (brand) => {
      return (
        brand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        brand.slug.toLowerCase().includes(searchQuery.toLowerCase())
      );
    },
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteBrand = async (id: string) => {
    try {
      await brandApi.delete(id);
      if (showDeleted) {
        fetchDeletedBrands();
      } else {
        fetchBrands();
      }
    } catch {
      // Xử lý lỗi nếu cần
    }
  };

  const handleRestoreBrand = async (id: string) => {
    try {
      await brandApi.restore(id);
      fetchDeletedBrands();
      fetchBrands();
    } catch {
      // Xử lý lỗi nếu cần
    }
  };

  const handleUpdateStatus = async (id: string, isActive: boolean) => {
    try {
      await brandApi.updateStatus(id, { isActive });
      fetchBrands();
    } catch {
      // Xử lý lỗi nếu cần
    }
  };

  return (
    <div className="p-6 w-full font-sans">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight leading-snug">
          Danh Sách Thương Hiệu
        </h2>
        {!isSearchVisible ? (
          <button
            onClick={toggleSearchVisibility}
            className="flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 px-5 py-2 rounded-3xl shadow transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-300 active:bg-gray-200"
          >
            <IoIosSearch className="text-xl text-gray-500" />
            <span className="font-medium">Tìm kiếm</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2 w-full max-w-md">
            <IoIosSearch
              onClick={handleBack}
              className="text-gray-400 cursor-pointer text-xl"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Tìm theo tên hoặc slug..."
              className="w-full px-4 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        )}
      </div>

      {/* Tab chuyển đổi */}
      <div className="flex border-b mb-4">
        <button
          onClick={() => setShowDeleted(false)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${
            !showDeleted
              ? "text-blue-600 border-blue-600"
              : "text-gray-500 border-transparent hover:text-blue-600"
          }`}
        >
          Thương hiệu đang hoạt động
        </button>
        <button
          onClick={() => setShowDeleted(true)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${
            showDeleted
              ? "text-blue-600 border-blue-600"
              : "text-gray-500 border-transparent hover:text-blue-600"
          }`}
        >
          Thương hiệu đã xóa
        </button>
        {!showDeleted && (
          <button
            className="ml-auto px-4 py-2 bg-slate-500 text-white rounded-3xl font-medium"
            onClick={() => setShowAddBrand(true)}
          >
            Thêm Thương Hiệu
          </button>
        )}
      </div>

      {/* Add Brand Modal */}
      {showAddBrand && (
        <AddBrand
          handleClose={() => setShowAddBrand(false)}
          onSuccess={fetchBrands}
        />
      )}
      {/* Edit Brand Modal */}
      {editingBrand && (
        <EditBrand
          brand={editingBrand}
          onClose={() => setEditingBrand(null)}
          onSuccess={fetchBrands}
        />
      )}
      {/* Brands Table */}
      <div className="overflow-x-auto overflow-y-visible shadow rounded-lg">
        <table className="min-w-full bg-white rounded-md overflow-hidden border text-[13px]">
          <thead className="bg-gray-50 text-gray-700 text-xs font-semibold uppercase">
            <tr>
              <th className="py-2.5 px-3 text-left border-b">ID</th>
              <th className="py-2.5 px-3 text-left border-b">
                Tên Thương Hiệu
              </th>
              <th className="py-2.5 px-3 text-left border-b">Slug</th>
              <th className="py-2.5 px-3 text-left border-b">Mô Tả</th>
              <th className="py-2.5 px-3 text-center border-b">Logo</th>
              <th className="py-2.5 px-3 text-center border-b">Trạng Thái</th>
              <th className="py-2.5 px-3 text-center border-b">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredBrands.map((brand) => {
              return (
                <tr key={brand.id} className="hover:bg-gray-50 border-t">
                  <td className="px-3 py-2.5 text-xs">{brand.id}</td>
                  <td className="px-3 py-2.5 text-xs">{brand.name}</td>
                  <td className="px-3 py-2.5 text-xs">{brand.slug}</td>
                  <td className="px-3 py-2.5 text-xs">{brand.description}</td>
                  <td className="px-3 py-2.5 text-center">
                    {brand.logo?.url ? (
                      <img
                        src={brand.logo.url}
                        alt={brand.name}
                        className="h-10 w-10 object-contain mx-auto"
                      />
                    ) : (
                      <span className="text-gray-400">Không có</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {brand.deletedAt ? (
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
                        Đã xóa
                      </span>
                    ) : brand.isActive ? (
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
                                  onClick: () => setEditingBrand(brand),
                                },
                                {
                                  label: "Xóa",
                                  tone: "danger",
                                  onClick: () => handleDeleteBrand(brand.id),
                                },
                                {
                                  label: brand.isActive
                                    ? "Tắt hoạt động"
                                    : "Kích hoạt",
                                  onClick: () =>
                                    handleUpdateStatus(
                                      brand.id,
                                      !brand.isActive,
                                    ),
                                },
                                {
                                  label: "Quản lý logo",
                                  onClick: () => setShowLogoManager(brand),
                                },
                              ]
                            : [
                                {
                                  label: "Khôi phục",
                                  tone: "success",
                                  onClick: () => handleRestoreBrand(brand.id),
                                },
                              ]
                        }
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Modal quản lý logo */}
      {showLogoManager && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-full max-w-md relative">
            <button
              className="absolute top-2 right-2 text-xl font-bold"
              onClick={() => setShowLogoManager(null)}
            >
              ×
            </button>
            <BrandLogoManager
              brandId={showLogoManager.id}
              logo={showLogoManager.logo}
              reloadBrand={fetchBrands}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ListBrandsPage;
