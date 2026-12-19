import React, { useEffect, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productApi } from "../../../repositories/product.repository";
import { brandApi } from "../../../repositories/brand.repository";
import { categoryApi } from "../../../repositories/category.repository";
import type { Product } from "../../../models/product.model";

interface EditProductProps {
  handleClose: () => void;
  product: Product;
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

const EditProduct: React.FC<EditProductProps> = ({ handleClose, product }) => {
  const [formData, setFormData] = useState({
    name: product.name,
    description: product.description ?? "",
    categoryId: product.categoryId || product.category?.id || "",
    brandId: product.brandId || product.brand?.id || "",
  });
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    setFormData({
      name: product.name,
      description: product.description ?? "",
      categoryId: product.categoryId || product.category?.id || "",
      brandId: product.brandId || product.brand?.id || "",
    });
  }, [product]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await brandApi.getBrands();
        setBrands((res.data.data as Brand[]) || []);
      } catch {
        setBrands([]);
      }
    };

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
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi cho sản phẩm "${formData.name.trim() || product.name}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await productApi.update(product.id, formData);
      handleClose();
    } catch {
      setError("Cập nhật sản phẩm thất bại!");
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
        aria-labelledby="edit-product-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-2xl min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="edit-product-title"
              className="text-sm font-semibold text-slate-800"
            >
              Cập nhật sản phẩm
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-500">
              {product.name}
            </p>
          </div>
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
              <label className={labelClass} htmlFor="edit-product-name">
                Tên sản phẩm
              </label>
              <input
                id="edit-product-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-product-description">
                Mô tả
              </label>
              <textarea
                id="edit-product-description"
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
                <label className={labelClass} htmlFor="edit-product-category">
                  Danh mục
                </label>
                <select
                  id="edit-product-category"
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
                <label className={labelClass} htmlFor="edit-product-brand">
                  Thương hiệu
                </label>
                <select
                  id="edit-product-brand"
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
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;
