import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { productApi } from "../../../services/ProductService";
import { brandApi } from "../../../services/BrandService";
import { categoryApi } from "../../../services/CategoryService";
import { Product } from "../../../model/Product";
import AddProduct from "./AddProduct";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";

const ProductPage = () => {
  const getProductId = (product: Product) =>
    product.product_id || (product as unknown as { id?: string; _id?: string }).id || (product as unknown as { _id?: string })._id || "";

  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);

  // Modal cập nhật trạng thái active
  const [showActiveModal, setShowActiveModal] = useState(false);
  const [activeForm, setActiveForm] = useState({
    is_active: false,
    cascade: true,
  });

  // State cho form sửa
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    category: "",
    brand: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [brands, setBrands] = useState<{ brand_id: string; name: string }[]>(
    [],
  );
  const [categories, setCategories] = useState<
    { category_id: string; name: string }[]
  >([]);
  const [filterCategory, setFilterCategory] = useState<string>("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = showDeleted
        ? await productApi.getDeleted()
        : await productApi.getAll();
      setProducts(res.data.data || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [showDeleted]);

  useEffect(() => {
    categoryApi.getAll().then((res: unknown) => {
      const payload = (
        res as { data?: { data?: { category_id: string; name: string }[] } }
      )?.data?.data;
      setCategories(payload || []);
    });
  }, []);

  useEffect(() => {
    if (showEdit) {
      brandApi.getAll().then((res: unknown) => {
        const payload = (
          res as { data?: { data?: { brand_id: string; name: string }[] } }
        )?.data?.data;
        setBrands(payload || []);
      });
    }
  }, [showEdit]);

  const filteredProducts = filterCategory
    ? products.filter((p) => p.category_id === filterCategory)
    : products;

  const handleAddSuccess = () => {
    setShowAdd(false);
    fetchProducts();
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setEditForm({
      name: product.name,
      description: product.description,
      category: product.category_id,
      brand: product.brand_id,
    });
    setEditError(null);
    setShowEdit(true);
  };

  const handleEditChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setEditLoading(true);
    setEditError(null);
    try {
      await productApi.update(getProductId(selectedProduct), editForm);
      setShowEdit(false);
      fetchProducts();
    } catch {
      setEditError("Cập nhật sản phẩm thất bại!");
    } finally {
      setEditLoading(false);
    }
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
    setActiveForm({ is_active: !product.is_active, cascade: true });
    setShowActiveModal(true);
  };

  // Gửi cập nhật trạng thái active
  const handleActiveSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProduct) return;
    await productApi.updateStatus(getProductId(selectedProduct), activeForm);
    setShowActiveModal(false);
    fetchProducts();
  };

  const handleUpdateStockStatus = async (product: Product) => {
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
    <div className="p-6 w-full font-sans">
      <h2 className="text-3xl font-bold text-gray-800 tracking-tight leading-snug mb-6">
        Danh Sách Sản Phẩm
      </h2>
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
          Sản phẩm
        </button>
        <button
          onClick={() => setShowDeleted(true)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${
            showDeleted
              ? "text-blue-600 border-blue-600"
              : "text-gray-500 border-transparent hover:text-blue-600"
          }`}
        >
          Sản phẩm đã xóa
        </button>
        {!showDeleted && (
          <button
            className="ml-auto px-4 py-2 bg-slate-500 text-white rounded-3xl font-medium"
            onClick={() => openModal("add")}
          >
            Thêm Sản Phẩm
          </button>
        )}
      </div>

      {/* Bộ lọc */}
      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm font-medium text-gray-600 whitespace-nowrap">
          Danh Mục:
        </label>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 min-w-[180px]"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.category_id} value={cat.category_id}>
              {cat.name}
            </option>
          ))}
        </select>
        {filterCategory && (
          <button
            onClick={() => setFilterCategory("")}
            className="text-xs text-gray-400 hover:text-gray-600 transition"
          >
            ✕ Xóa lọc
          </button>
        )}
        <span className="ml-auto text-sm text-gray-400">
          {filteredProducts.length} sản phẩm
        </span>
      </div>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <div className="overflow-x-auto shadow rounded-lg">
          <table className="min-w-full w-full bg-white rounded-md overflow-hidden border font-sans text-[13px]">
            <thead className="bg-gray-50 text-gray-700 text-xs font-semibold uppercase">
              <tr>
                <th className="py-2.5 px-3 text-left border-b">Mã SP</th>
                <th className="py-2.5 px-3 text-left border-b">Tên Sản Phẩm</th>
                <th className="py-2.5 px-3 text-left border-b">Danh Mục</th>
                <th className="py-2.5 px-3 text-left border-b">Thương Hiệu</th>
                <th className="py-2.5 px-3 text-left border-b">Giá</th>
                <th className="py-2.5 px-3 text-center border-b">Biến thể</th>
                <th className="py-2.5 px-3 text-center border-b">Trạng Thái</th>
                <th className="py-2.5 px-3 text-center border-b">Tồn Kho</th>
                <th className="py-2.5 px-3 text-center border-b">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const { name, stock_status, is_active } = product;
                const productId = getProductId(product);
                const stockKey = stock_status || "out_of_stock";

                // Sử dụng variantSummary nếu có, nếu không thì fallback về price
                const priceRange = product.variant_summary?.price_range || {
                  min: product.price,
                  max: product.price,
                };

                return (
                  <tr
                    key={productId}
                    className="hover:bg-gray-50 border-t cursor-pointer"
                    onClick={() => navigate(`/admin/products/${productId}`)}
                  >
                    <td className="px-3 py-2.5 text-xs font-semibold text-gray-600">
                      {productId || "-"}
                    </td>
                    <td className="px-3 py-2.5 text-xs font-medium text-gray-800">
                      {name}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {product.category?.name ||
                        categories.find(
                          (cat) => cat.category_id === product.category_id,
                        )?.name ||
                        product.category_id}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {product.brand?.name ||
                        brands.find((b) => b.brand_id === product.brand_id)
                          ?.name ||
                        product.brand_id}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {priceRange?.min && priceRange?.max
                        ? `${priceRange.min.toLocaleString()} - ${priceRange.max.toLocaleString()} VND`
                        : ""}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full font-medium">
                        {product.variant_summary?.active ?? 0} biến thể
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!showDeleted && (
                        <button
                          type="button"
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold focus:outline-none transition ${
                            is_active
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                          onClick={() => openActiveModal(product)}
                          title="Cập nhật trạng thái"
                        >
                          {is_active ? "Đang bán" : "Ẩn"}
                        </button>
                      )}
                    </td>
                    <td
                      className="px-4 py-3 text-center select-none cursor-pointer"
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
                          in_stock: (
                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                              Còn hàng
                            </span>
                          ),
                          low_stock: (
                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-semibold">
                              Sắp hết hàng
                            </span>
                          ),
                          out_of_stock: (
                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
                              Hết hàng
                            </span>
                          ),
                        }[stockKey]
                      }
                    </td>
                    <td
                      className="px-4 py-3"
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
                                      navigate(`/admin/products/${productId}`),
                                  },
                                  {
                                    label: "Chỉnh sửa",
                                    onClick: () => openModal("edit", product),
                                  },
                                  {
                                    label: "Xóa",
                                    tone: "danger",
                                    onClick: () => openModal("delete", product),
                                  },
                                ]
                              : [
                                  {
                                    label: "Khôi phục",
                                    tone: "success",
                                    onClick: () =>
                                      handleRestore(productId),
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
      )}

      {showAdd && <AddProduct handleClose={handleAddSuccess} />}

      {showEdit && selectedProduct && (
        <div className="fixed inset-0 bg-gray-300 bg-opacity-75 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-lg w-auto relative text-black">
            <button
              type="button"
              onClick={() => closeModal("edit")}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 transition duration-300"
            >
              &times;
            </button>
            <h2 className="text-xl font-bold mb-8 text-center">Sửa Sản Phẩm</h2>
            <form className="space-y-4" onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-600">
                  Tên sản phẩm
                </label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  placeholder="Nhập tên sản phẩm"
                  className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-600">
                  Mô tả
                </label>
                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  placeholder="Nhập mô tả"
                  className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  rows={3}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-600">
                  Danh mục
                </label>
                <select
                  name="category"
                  value={editForm.category}
                  onChange={handleEditChange}
                  className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-600">
                  Thương hiệu
                </label>
                <select
                  name="brand"
                  value={editForm.brand}
                  onChange={handleEditChange}
                  className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Chọn thương hiệu</option>
                  {brands.map((brand) => (
                    <option key={brand.brand_id} value={brand.brand_id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
              {editError && (
                <div className="text-red-500 text-sm mb-2">{editError}</div>
              )}
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => closeModal("edit")}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md"
                >
                  {editLoading ? "Đang cập nhật..." : "Cập nhật"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDelete && selectedProduct && (
        <div className="fixed inset-0 bg-gray-300 bg-opacity-75 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-lg w-auto relative text-black">
            <h2 className="text-xl font-bold mb-4 text-center">Xác nhận xóa</h2>
            <p className="text-center mb-6">
              Bạn có chắc chắn muốn xóa sản phẩm "{selectedProduct.name}"?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => closeModal("delete")}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md"
              >
                Hủy
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-md"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal cập nhật trạng thái active */}
      {showActiveModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm relative">
            <h2 className="text-xl font-bold mb-4">
              Cập nhật trạng thái sản phẩm
            </h2>
            <form onSubmit={handleActiveSubmit}>
              <div className="mb-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={activeForm.is_active}
                  onChange={(e) =>
                    setActiveForm((f) => ({
                      ...f,
                      is_active: e.target.checked,
                    }))
                  }
                />
                <label htmlFor="is_active">
                  {activeForm.is_active
                    ? "Đang bán (is_active = true)"
                    : "Ẩn (is_active = false)"}
                </label>
              </div>
              <div className="mb-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="cascade"
                  checked={activeForm.cascade}
                  onChange={(e) =>
                    setActiveForm((f) => ({ ...f, cascade: e.target.checked }))
                  }
                />
                <label htmlFor="cascade">Cập nhật cho biến thể (cascade)</label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded"
                  onClick={() => closeModal("active")}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded"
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
