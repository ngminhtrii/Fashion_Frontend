import React, { useState } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { sizeApi } from "../../../repositories/size.repository";
import { getApiErrorMessage } from "../../../utils/api-error";

interface AddSizeProps {
  handleClose: () => void;
  onSuccess?: () => void;
}

const AddSize: React.FC<AddSizeProps> = ({ handleClose, onSuccess }) => {
  const [sizeType, setSizeType] = useState("");
  const [value, setValue] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Thêm kích thước ${value === "" ? "này" : value}?`,
      confirmLabel: "Thêm",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await sizeApi.create({ value: Number(value), description, type: sizeType });
      if (onSuccess) onSuccess();
      handleClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Thêm size thất bại!"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-300 bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md relative text-black">
        <button type="button" onClick={handleClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        <h2 className="text-xl font-bold mb-6 text-center">Thêm Kích Thước</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-600">Loại sản phẩm</label>
            <input
              type="text"
              value={sizeType}
              onChange={(e) => setSizeType(e.target.value)}
              placeholder="VD: Áo, Quần"
              className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Size chỉ hiện khi tạo biến thể của danh mục có cùng loại, ví dụ Áo hoặc Quần.
            </p>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600">Giá trị size (số)</label>
            <input type="number" step="0.5" value={value}
              onChange={(e) => setValue(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="VD: 38"
              className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md" required />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600">Mô tả đầy đủ</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: M – Ngực 92-96cm, Eo 74-78cm"
              className="mt-2 block w-full px-4 py-2 border border-gray-300 rounded-md" required />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <div className="flex justify-end gap-4">
            <button type="submit" disabled={loading}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-md">
              {loading ? "Đang thêm..." : "Thêm Size"}
            </button>
            <button type="button" onClick={handleClose}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-md">
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSize;
