import React, { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox, HiOutlinePhoto } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { brandApi } from "../../../repositories/brand.repository";
import AddBrand from "./AddBrand";
import EditBrand from "./EditBrand";
import BrandLogoManager from "./BrandLogoManager";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";
import AdminPagination from "../../../components/admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";

interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo?: {
    url: string;
    publicId: string;
  };
  isActive: boolean;
  deletedAt: string | null;
  deletedBy: string | { id: string; name?: string } | null;
  createdAt: string;
  updatedAt: string;
}

type BrandApiItem = {
  id?: string;
  brand_id?: string;
  name?: string;
  slug?: string;
  description?: string;
  logoUrl?: string | null;
  logoPublicId?: string | null;
  logo_url?: string | null;
  logo_public_id?: string | null;
  logo?: { url?: string; publicId?: string };
  isActive?: boolean;
  is_active?: boolean;
  deletedAt?: string | null;
  deleted_at?: string | null;
  deletedBy?: string | { id: string; name?: string } | null;
  deleted_by_id?: string | null;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
};

const normalizeBrand = (brand: BrandApiItem): Brand => {
  const logoUrl =
    brand?.logo?.url || brand?.logoUrl || brand?.logo_url || null;
  const isActive =
    typeof brand?.isActive === "boolean"
      ? brand.isActive
      : typeof brand?.is_active === "boolean"
        ? brand.is_active
        : false;
  return {
    id: brand?.id || brand?.brand_id || "",
    name: brand?.name || "",
    slug: brand?.slug || "",
    description: brand?.description || "",
    logo: logoUrl
      ? {
          url: logoUrl,
          publicId:
            brand?.logo?.publicId ||
            brand?.logoPublicId ||
            brand?.logo_public_id ||
            "",
        }
      : undefined,
    isActive,
    deletedAt: brand?.deletedAt || brand?.deleted_at || null,
    deletedBy: brand?.deletedBy || brand?.deleted_by_id || null,
    createdAt: brand?.createdAt || brand?.created_at || "",
    updatedAt: brand?.updatedAt || brand?.updated_at || "",
  };
};

const ListBrandsPage: React.FC = () => {
  const confirm = useConfirm();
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
      const res = await brandApi.getBrands();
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

  const sourceList = showDeleted ? deletedBrands : brands;

  const filteredBrands = useMemo(
    () =>
      sourceList.filter((brand) =>
        brand.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [sourceList, searchQuery],
  );

  const isListEmpty = sourceList.length === 0;
  const isFilterEmpty =
    filteredBrands.length === 0 && sourceList.length > 0 && searchQuery.trim();

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredBrands);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteBrand = async (id: string) => {
    const name = sourceList.find((item) => item.id === id)?.name ?? "này";
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Bạn có chắc chắn muốn xóa thương hiệu "${name}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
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
    const name = brands.find((item) => item.id === id)?.name ?? "này";
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: isActive
        ? `Bật thương hiệu "${name}"?`
        : `Ẩn thương hiệu "${name}"?`,
      confirmLabel: "Cập nhật",
    });
    if (!ok) return;
    try {
      await brandApi.updateStatus(id, { isActive });
      fetchBrands();
    } catch {
      // Xử lý lỗi nếu cần
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        {/* Page header + toolbar */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách thương hiệu
            </h1>
            {/* <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
              Quản lý tên, mô tả và logo. Dùng tab bên dưới để chuyển giữa đang
              hoạt động và đã xóa.
            </p> */}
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
                  placeholder="Tìm theo tên..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
            {!showDeleted && (
              <button
                type="button"
                onClick={() => setShowAddBrand(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 hover:border-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:bg-slate-950 sm:ml-0"
              >
                Thêm thương hiệu
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex flex-wrap gap-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setShowDeleted(false)}
            className={`cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors duration-200 border-b-2 -mb-px ${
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
            className={`cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors duration-200 border-b-2 -mb-px ${
              showDeleted
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Đã xóa
          </button>
        </div>

        {/* Brands table */}
        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
          <table className="panel-data-table min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-20 whitespace-nowrap px-3 py-3 sm:px-4">ID</th>
                <th className="min-w-[140px] px-3 py-3 sm:px-4">
                  Tên thương hiệu
                </th>
                <th className="min-w-[180px] max-w-md px-3 py-3 sm:px-4">
                  Mô tả
                </th>
                <th className="w-24 px-3 py-3 text-center sm:px-4">Logo</th>
                <th className="w-36 px-3 py-3 text-center sm:px-4">
                  Trạng thái
                </th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((brand) => (
                <tr
                  key={brand.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-slate-500 sm:px-4">
                    <span
                      className="block max-w-[4.5rem] truncate"
                      title={brand.id}
                    >
                      {brand.id}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-sm font-medium text-slate-900 sm:px-4">
                    {brand.name}
                  </td>
                  <td className="max-w-md px-3 py-3 text-slate-600 sm:px-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed sm:text-[13px]"
                      title={brand.description}
                    >
                      {brand.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center sm:px-4">
                    {brand.logo?.url ? (
                      <img
                        src={brand.logo.url}
                        alt={`Logo ${brand.name}`}
                        className="mx-auto h-10 w-10 rounded-lg border border-slate-100 bg-white object-contain p-0.5"
                      />
                    ) : (
                      <div
                        className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-slate-400"
                        title="Chưa có logo"
                      >
                        <HiOutlinePhoto className="h-5 w-5" aria-hidden />
                        <span className="sr-only">Chưa có logo</span>
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 text-center text-slate-700 sm:px-4">
                    {brand.deletedAt
                      ? "Đã xóa"
                      : brand.isActive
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
              ))}
              {filteredBrands.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      {isFilterEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Không tìm thấy thương hiệu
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
                            {showDeleted
                              ? "Chưa có thương hiệu đã xóa"
                              : "Chưa có thương hiệu nào"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {showDeleted
                              ? "Các mục đã xóa sẽ hiển thị tại đây."
                              : "Tạo thương hiệu đầu tiên để dùng trong sản phẩm."}
                          </p>
                          {!showDeleted && (
                            <button
                              type="button"
                              onClick={() => setShowAddBrand(true)}
                              className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                            >
                              Thêm thương hiệu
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

      {showAddBrand && (
        <AddBrand
          handleClose={() => setShowAddBrand(false)}
          onSuccess={fetchBrands}
        />
      )}
      {editingBrand && (
        <EditBrand
          key={editingBrand.id}
          brand={editingBrand}
          onClose={() => setEditingBrand(null)}
          onSuccess={fetchBrands}
        />
      )}
      {showLogoManager && (
        <BrandLogoManager
          brandId={showLogoManager.id}
          brandName={showLogoManager.name}
          logo={showLogoManager.logo}
          onClose={() => setShowLogoManager(null)}
          onSuccess={fetchBrands}
        />
      )}
    </div>
  );
};

export default ListBrandsPage;
