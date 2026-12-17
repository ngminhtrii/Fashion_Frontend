import React, { useState } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { categoryApi } from "../../../repositories/category.repository";

interface AddCategoryProps {
  handleClose: () => void;
  onSuccess?: () => void;
}

const AddCategoryPage: React.FC<AddCategoryProps> = ({
  handleClose,
  onSuccess,
}) => {
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Thêm danh mục "${categoryName.trim() || "này"}"?`,
      confirmLabel: "Thêm",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await categoryApi.create({
        name: categoryName.trim(),
        type: categoryType.trim(),
        description: categoryDescription.trim(),
      });
      if (onSuccess) onSuccess();
      handleClose();
    } catch {
      setError("Thêm danh mục thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-300 bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md relative text-black">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-2xl"
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-6 text-center">Thêm Danh Mục</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-600">
              Tên Danh Mục
            </label>
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              // placeholder="VD: Áo Sơ Mi, Giày Lười, Nón Bucket..."
              className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600">
              Loại danh mục
            </label>
            <input
              type="text"
              value={categoryType}
              onChange={(e) => setCategoryType(e.target.value)}
              placeholder="VD: Áo, Quần"
              className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
            {/* <p className="text-xs text-gray-400 mt-1">
              Giá trị lưu nguyên vào DB; khi thêm biến thể hệ thống lọc size có
              cùng <code className="text-xs">type</code>.
            </p> */}
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600">
              Mô tả
            </label>
            <textarea
              value={categoryDescription}
              onChange={(e) => setCategoryDescription(e.target.value)}
              placeholder="Mô tả ngắn về danh mục..."
              className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <div className="flex justify-end gap-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-md"
            >
              {loading ? "Đang thêm..." : "Thêm Danh Mục"}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-md"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategoryPage;
