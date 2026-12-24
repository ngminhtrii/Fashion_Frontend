import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productApi } from "../../../repositories/product.repository";
import { brandApi } from "../../../repositories/brand.repository";
import { categoryApi } from "../../../repositories/category.repository";
import { Product } from "../../../models/product.model";
import AddProduct from "./AddProduct";
import ImportProductsModal from "./ImportProductsModal";
import EditProduct from "./EditProduct";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";

const ProductPage = () => {
  const confirm = useConfirm();
  const getProductId = (product: Product) => product.id;
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showActiveModal, setShowActiveModal] = useState(false);
  const [activeStatusError, setActiveStatusError] = useState<string | null>(
    null,
  );
  const [activeForm, setActiveForm] = useState({
    isActive: false,
    cascade: true,
  });

  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );
  const [filterCategory, setFilterCategory] = useState<string>("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = showDeleted
        ? await productApi.getDeleted()
        : await productApi.getAll();
      const payload = (res as { data?: { data?: Product[] } })?.data?.data;
      setProducts(payload || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [showDeleted]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    categoryApi.getAll().then((res: unknown) => {
      const payload = (
        res as { data?: { data?: { id: string; name: string }[] } }
      )?.data?.data;
      setCategories(payload || []);
    });
  }, []);

  useEffect(() => {
    brandApi.getBrands().then((res: unknown) => {
      const payload = (
        res as { data?: { data?: { id: string; name: string }[] } }
      )?.data?.data;
      setBrands(payload || []);
    });
  }, []);

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const categoryName =
          product.category?.name ||
          categories.find((cat) => cat.id === product.categoryId)?.name ||
          "";
        const brandName =
          product.brand?.name ||
          brands.find((brand) => brand.id === product.brandId)?.name ||
          "";
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch = query
          ? [product.name, product.description, categoryName, brandName]
              .filter(Boolean)
              .some((value) => (value ?? "").toLowerCase().includes(query))
          : true;
        const matchesCategory = filterCategory
          ? product.categoryId === filterCategory
          : true;

        return matchesSearch && matchesCategory;
      }),
    [brands, categories, filterCategory, products, searchQuery],
  );

  const hasActiveFilters = Boolean(searchQuery.trim()) || filterCategory !== "";
  const isListEmpty = products.length === 0;
  const isFilterEmpty =
    filteredProducts.length === 0 && products.length > 0 && hasActiveFilters;

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredProducts);

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilterCategory("");
  };

  const handleAddSuccess = () => {
    setShowAdd(false);
    fetchProducts();
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setShowEdit(true);
  };

  const handleEditClose = () => {
    setShowEdit(false);
    setSelectedProduct(null);
    fetchProducts();
  };

  const openDeleteModal = (product: Product) => {
    setSelectedProduct(product);
    setShowDelete(true);
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    await productApi.delete(getProductId(selectedProduct));
    setShowDelete(false);
    fetchProducts();
  };

  const handleRestore = async (id: string) => {
    await productApi.restore(id);
    fetchProducts();
  };

  // Mở modal cập nhật trạng thái active
  const openActiveModal = (product: Product) => {
    setSelectedProduct(product);
    setActiveForm({ isActive: !product.isActive, cascade: true });
    setActiveStatusError(null);
    setShowActiveModal(true);
  };

  // Gửi cập nhật trạng thái active
  const handleActiveSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (selectedProduct.isActive && !activeForm.isActive) {
      const ok = await confirm({
        title: "Xác nhận ẩn sản phẩm",
        message: activeForm.cascade
          ? `Bạn có chắc chắn muốn ẩn "${selectedProduct.name}" khỏi cửa hàng không? Các biến thể chưa xóa cũng sẽ bị ẩn.`
          : `Bạn có chắc chắn muốn ẩn "${selectedProduct.name}" khỏi cửa hàng không?`,
        confirmLabel: "Ẩn sản phẩm",
        tone: "danger",
      });
      if (!ok) return;
    }

    try {
      const productId = getProductId(selectedProduct);
      await productApi.updateStatus(productId, activeForm);
      setProducts((current) =>
        current.map((product) =>
          getProductId(product) === productId
            ? { ...product, isActive: activeForm.isActive }
            : product,
        ),
      );
      await fetchProducts();
      setShowActiveModal(false);
    } catch {
      setActiveStatusError("Không thể cập nhật trạng thái sản phẩm.");
    }
  };

  const handleUpdateStockStatus = async (product: Product) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Cập nhật tồn kho cho "${product.name}"?`,
      confirmLabel: "Cập nhật",
    });
    if (!ok) return;
    await productApi.updateStockStatus(getProductId(product));
    fetchProducts();
  };

  const openModal = (type: string, product?: Product) => {
    if (product) setSelectedProduct(product);
    switch (type) {
      case "add":
        setShowAdd(true);
        break;
      case "edit":
        openEditModal(product!);
        break;
      case "delete":
        openDeleteModal(product!);
        break;
    }
  };

  const closeModal = (type: string) => {
    switch (type) {
      case "add":
        setShowAdd(false);
        break;
      case "edit":
        setShowEdit(false);
        break;
      case "delete":
        setShowDelete(false);
        break;
      case "active":
        setShowActiveModal(false);
        break;
    }
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách sản phẩm
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-2xl lg:shrink-0">
            {!showDeleted && (
              <>
                <button
                  type="button"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                  onClick={() => setShowImport(true)}
                >
                  Nhập từ file
                </button>
                <button
                  type="button"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:bg-slate-950 sm:ml-0"
                  onClick={() => openModal("add")}
                >
                  Thêm sản phẩm
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-[minmax(260px,1fr)_240px_auto]">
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
                  placeholder="Tên, mô tả, danh mục, thương hiệu..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 shadow-inner shadow-slate-100/70 transition-colors duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Danh mục
                </span>
                <select
                  id="product-category-filter"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-800 shadow-inner shadow-slate-100/70 transition-colors duration-200 hover:border-slate-300 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <span className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-600 md:w-auto">
                  {filteredProducts.length} sản phẩm
                </span>
              </div>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                Xóa bộ lọc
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

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center shadow-sm">
            <p className="text-sm font-medium text-slate-700">Đang tải...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
            <table className="panel-data-table min-w-full text-[13px] text-slate-800">
              <colgroup>
                <col className="w-[72px]" />
                <col className="w-[24%]" />
                <col className="w-[13%]" />
                <col className="w-[13%]" />
                <col className="w-[17%]" />
                <col className="w-[104px]" />
                <col className="w-[112px]" />
                <col className="w-[118px]" />
                <col className="w-[80px]" />
              </colgroup>
              <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="whitespace-nowrap px-3 py-3">Mã SP</th>
                  <th className="px-4 py-3">Tên sản phẩm</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Thương hiệu</th>
                  <th className="px-4 py-3">Giá</th>
                  <th className="px-3 py-3 text-center">Biến thể</th>
                  <th className="px-3 py-3 text-center">Trạng thái</th>
                  <th className="px-3 py-3 text-center">Tồn kho</th>
                  <th className="px-3 py-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((product) => {
                  const { name, stockStatus, isActive } = product;
                  const productId = getProductId(product);
                  const stockKey = stockStatus || "out_of_stock";

                  // Sử dụng variantSummary nếu có, nếu không thì fallback về price.
                  const priceRange = product.variantSummary?.priceRange || {
                    min: product.price,
                    max: product.price,
                  };
                  const categoryLabel =
                    product.category?.name ||
                    categories.find((cat) => cat.id === product.categoryId)
                      ?.name ||
                    product.categoryId;
                  const brandLabel =
                    product.brand?.name ||
                    brands.find((b) => b.id === product.brandId)?.name ||
                    product.brandId;
                  const priceLabel =
                    priceRange?.min != null && priceRange?.max != null
                      ? priceRange.min === priceRange.max
                        ? `${priceRange.min.toLocaleString()} VND`
                        : `${priceRange.min.toLocaleString()} - ${priceRange.max.toLocaleString()} VND`
                      : "-";

                  return (
                    <tr
                      key={productId}
                      className="cursor-pointer transition-colors duration-150 hover:bg-slate-50/90"
                      onClick={() => navigate(`/admin/products/${productId}`)}
                    >
                      <td className="px-3 py-3 font-mono text-xs tabular-nums text-slate-500">
                        <span
                          className="block truncate"
                          title={
                            product.productCode
                              ? String(product.productCode)
                              : undefined
                          }
                        >
                          {product.productCode ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        <p
                          className="line-clamp-2 leading-relaxed"
                          title={name}
                        >
                          {name}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="block truncate" title={categoryLabel}>
                          {categoryLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="block truncate" title={brandLabel}>
                          {brandLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700">
                        <span
                          className="block max-w-full truncate"
                          title={priceLabel}
                        >
                          {priceLabel}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center text-slate-700">
                        {product.variantSummary?.active ?? 0}
                      </td>
                      <td
                        className="px-3 py-3 text-center text-slate-700"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {showDeleted ? (
                          "Đã xóa"
                        ) : (
                          <button
                            type="button"
                            className="cursor-pointer text-slate-700 hover:underline focus:outline-none focus-visible:underline"
                            onClick={() => openActiveModal(product)}
                            title="Cập nhật trạng thái"
                          >
                            {isActive ? "Đang bán" : "Ẩn"}
                          </button>
                        )}
                      </td>
                      <td
                        className={`px-3 py-3 text-center text-slate-700 ${
                          !showDeleted ? "cursor-pointer select-none" : ""
                        }`}
                        title={
                          !showDeleted
                            ? "Nhấn để cập nhật trạng thái tồn kho"
                            : ""
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!showDeleted) handleUpdateStockStatus(product);
                        }}
                      >
                        {
                          {
                            in_stock: "Còn hàng",
                            low_stock: "Sắp hết hàng",
                            out_of_stock: "Hết hàng",
                          }[stockKey]
                        }
                      </td>
                      <td
                        className="px-3 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex justify-center">
                          <AdminRowActionMenu
                            items={
                              !showDeleted
                                ? [
                                    {
                                      label: "Chi tiết",
                                      tone: "primary",
                                      onClick: () =>
                                        navigate(
                                          `/admin/products/${productId}`,
                                        ),
                                    },
                                    {
                                      label: "Cập nhật",
                                      onClick: () => openModal("edit", product),
                                    },
                                    {
                                      label: "Xóa",
                                      tone: "danger",
                                      onClick: () =>
                                        openModal("delete", product),
                                    },
                                  ]
                                : [
                                    {
                                      label: "Khôi phục",
                                      tone: "success",
                                      onClick: () => handleRestore(productId),
                                    },
                                  ]
                            }
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-14 sm:px-6">
                      <div className="mx-auto flex max-w-md flex-col items-center text-center">
                        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                          <HiOutlineInbox className="h-6 w-6" aria-hidden />
                        </span>
                        {isFilterEmpty ? (
                          <>
                            <p className="text-sm font-medium text-slate-900">
                              Không tìm thấy sản phẩm
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              Thử từ khóa khác hoặc xóa bộ lọc hiện tại.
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
                                ? "Chưa có sản phẩm đã xóa"
                                : "Chưa có sản phẩm nào"}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {showDeleted
                                ? "Các sản phẩm đã xóa sẽ hiển thị tại đây."
                                : "Tạo sản phẩm đầu tiên để bắt đầu quản lý kho."}
                            </p>
                            {!showDeleted && (
                              <button
                                type="button"
                                onClick={() => openModal("add")}
                                className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                              >
                                Thêm sản phẩm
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
              disabled={loading}
            />
          </div>
        )}
      </div>

      {showAdd && <AddProduct handleClose={handleAddSuccess} />}

      {showImport && (
        <ImportProductsModal
          onClose={() => setShowImport(false)}
          onImported={() => {
            fetchProducts();
          }}
        />
      )}

      {showEdit && selectedProduct && (
        <EditProduct product={selectedProduct} handleClose={handleEditClose} />
      )}

      {showDelete && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
            <h2 className="mb-3 text-center text-xl font-bold text-slate-900">
              Xác nhận xóa
            </h2>
            <p className="mb-6 text-center text-sm leading-relaxed text-slate-600">
              Bạn có chắc chắn muốn xóa sản phẩm "{selectedProduct.name}"?
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => closeModal("delete")}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="cursor-pointer rounded-xl border border-red-600 bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal cập nhật trạng thái active */}
      {showActiveModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Cập nhật trạng thái sản phẩm
            </h2>
            <p className="mb-4 text-sm text-slate-600">
              {selectedProduct.name}
            </p>
            <form onSubmit={handleActiveSubmit} className="space-y-4">
              {activeStatusError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  {activeStatusError}
                </p>
              ) : null}
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={activeForm.isActive}
                  className="mt-1 h-4 w-4 cursor-pointer rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
                  onChange={(e) =>
                    setActiveForm((f) => ({
                      ...f,
                      isActive: e.target.checked,
                    }))
                  }
                />
                <label
                  htmlFor="isActive"
                  className="cursor-pointer text-sm font-medium text-slate-700"
                >
                  {activeForm.isActive
                    ? "Bật sản phẩm, hiển thị trên cửa hàng"
                    : "Ẩn sản phẩm khỏi cửa hàng"}
                </label>
              </div>
              {Boolean(
                selectedProduct.variantSummary?.total ||
                  selectedProduct.variants?.length,
              ) && (
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                  <input
                    type="checkbox"
                    id="cascade"
                    checked={activeForm.cascade}
                    className="mt-1 h-4 w-4 cursor-pointer rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
                    onChange={(e) =>
                      setActiveForm((f) => ({
                        ...f,
                        cascade: e.target.checked,
                      }))
                    }
                  />
                  <label
                    htmlFor="cascade"
                    className="cursor-pointer text-sm font-medium text-slate-700"
                  >
                    <span className="block">
                      Đồng bộ trạng thái này cho các biến thể
                    </span>
                    <span className="mt-1 block text-xs font-normal leading-5 text-slate-500">
                      Các biến thể chưa xóa cũng sẽ được bật hoặc ẩn cùng sản
                      phẩm.
                    </span>
                  </label>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  onClick={() => closeModal("active")}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductPage;
