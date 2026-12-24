import React, { useState, useEffect } from "react";
import axios from "axios";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productApi } from "../../../repositories/product.repository";
import { brandApi } from "../../../repositories/brand.repository";
import { categoryApi } from "../../../repositories/category.repository";

interface AddProductProps {
  handleClose: () => void;
}

interface Brand {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const AddProduct: React.FC<AddProductProps> = ({ handleClose }) => {
  const [formData, setFormData] = useState({
    productCode: "",
    name: "",
    description: "",
    categoryId: "",
    brandId: "",
  });
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    // Lấy danh sách brand
    const fetchBrands = async () => {
      try {
        const res = await brandApi.getBrands();
        setBrands((res.data.data as Brand[]) || []);
      } catch {
        setBrands([]);
      }
    };
    // Lấy danh sách category
    const fetchCategories = async () => {
      try {
        const res = await categoryApi.getAll();
        setCategories((res.data.data as Category[]) || []);
      } catch {
        setCategories([]);
      }
    };
    fetchBrands();
    fetchCategories();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Thêm sản phẩm "${formData.name.trim() || "này"}"?`,
      confirmLabel: "Thêm",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await productApi.create({
        ...formData,
        productCode: Number(formData.productCode),
      });
      handleClose();
    } catch (createError) {
      const responseMessage = axios.isAxiosError<{ message?: string }>(
        createError,
      )
        ? createError.response?.data?.message
        : undefined;
      setError(responseMessage || "Thêm sản phẩm thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-product-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-2xl min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <h2
            id="add-product-title"
            className="text-sm font-semibold text-slate-800"
          >
            Thêm sản phẩm
          </h2>
          <button
            type="button"
            onClick={handleClose}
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
              <label className={labelClass} htmlFor="add-product-code">
                Mã sản phẩm
              </label>
              <input
                id="add-product-code"
                type="number"
                name="productCode"
                value={formData.productCode}
                onChange={handleChange}
                min={1}
                step={1}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="add-product-name">
                Tên sản phẩm
              </label>
              <input
                id="add-product-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="add-product-description">
                Mô tả
              </label>
              <textarea
                id="add-product-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className={`${fieldClass} resize-y`}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="add-product-category">
                  Danh mục
                </label>
                <select
                  id="add-product-category"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="add-product-brand">
                  Thương hiệu
                </label>
                <select
                  id="add-product-brand"
                  name="brandId"
                  value={formData.brandId}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                >
                  <option value="">Chọn thương hiệu</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
            <p className="mr-auto self-center text-xs text-slate-500">
              Sản phẩm mới sẽ ở trạng thái ẩn cho đến khi được bật bán.
            </p>
            <button
              type="button"
              onClick={handleClose}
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
              {loading ? "Đang lưu..." : "Thêm sản phẩm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
