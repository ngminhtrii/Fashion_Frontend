import React, { useState } from "react";
import { FaTimes, FaUndo } from "react-icons/fa";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../../../utils/errorHandler";
import {
  RETURN_REASON_CATEGORY,
  RETURN_REASON_LABEL,
  type ReturnReasonCategory,
} from "../../../../constants/return-reason";

interface ReturnOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    reasonCategory: ReturnReasonCategory;
    description: string;
  }) => Promise<void>;
  orderCode: string;
  loading?: boolean;
}

const CATEGORIES = Object.values(RETURN_REASON_CATEGORY);

const ReturnOrderModal: React.FC<ReturnOrderModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  orderCode,
  loading = false,
}) => {
  const [reasonCategory, setReasonCategory] = useState<ReturnReasonCategory>(
    RETURN_REASON_CATEGORY.WRONG_SIZE,
  );
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 10) {
      setError("Mô tả cần ít nhất 10 ký tự");
      return;
    }
    if (description.trim().length > 1000) {
      setError("Mô tả không được vượt quá 1000 ký tự");
      return;
    }
    setError("");
    try {
      await onConfirm({
        reasonCategory,
        description: description.trim(),
      });
      setDescription("");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleClose = () => {
    if (!loading) {
      setDescription("");
      setError("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <FaUndo className="text-amber-600 text-xl" />
            <h2 className="text-xl font-semibold text-gray-800">
              Yêu cầu trả hàng
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-gray-700 text-sm leading-relaxed">
            Đơn{" "}
            <span className="font-semibold text-blue-600">{orderCode}</span> đã
            giao. Vui lòng chọn lý do và mô tả chi tiết. Cửa hàng sẽ duyệt trong
            vòng làm việc; sau khi duyệt, bạn gửi hàng về kho theo hướng dẫn.
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lý do trả hàng
            </label>
            <select
              value={reasonCategory}
              onChange={(e) =>
                setReasonCategory(e.target.value as ReturnReasonCategory)
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            >
              {CATEGORIES.map((key) => (
                <option key={key} value={key}>
                  {RETURN_REASON_LABEL[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả chi tiết
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Mô tả tình trạng sản phẩm, lý do trả..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
            >
              {loading ? "Đang gửi..." : "Gửi yêu cầu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReturnOrderModal;