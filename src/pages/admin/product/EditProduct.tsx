import React, { useEffect, useState } from "react";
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
    <div className="fixed inset-0 bg-gray-300 bg-opacity-75 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl relative text-black max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 transition duration-300"
        >
          &times;
        </button>
        <h2 className="text-2xl font-bold mb-8 text-center">Sửa Sản Phẩm</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">
              Tên Sản Phẩm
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
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">
              Mô Tả
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            ></textarea>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">
              Danh Mục
            </label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">
              Thương Hiệu
            </label>
            <select
              name="brandId"
              value={formData.brandId}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="">-- Chọn thương hiệu --</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition duration-300"
            >
              {loading ? "Đang cập nhật..." : "Cập nhật"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;
