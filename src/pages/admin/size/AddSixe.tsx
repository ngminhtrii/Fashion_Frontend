import React, { useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { sizeApi } from "../../../repositories/size.repository";
import { getApiErrorMessage } from "../../../utils/api-error";

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

interface AddSizeProps {
  handleClose: () => void;
  onSuccess?: () => void;
  categoryTypes: string[];
  categoryTypesLoading: boolean;
  categoryTypesError: string | null;
}

const AddSize: React.FC<AddSizeProps> = ({
  handleClose,
  onSuccess,
  categoryTypes,
  categoryTypesLoading,
  categoryTypesError,
}) => {
  const [sizeType, setSizeType] = useState("");
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Thêm kích thước ${value || "này"}?`,
      confirmLabel: "Thêm",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      await sizeApi.create({ value: value.trim(), description, type: sizeType });
      if (onSuccess) onSuccess();
      handleClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Thêm size thất bại!"));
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
        aria-labelledby="add-size-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <h2 id="add-size-title" className="text-sm font-semibold text-slate-800">
            Thêm kích thước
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
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
        >
          <div className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="add-size-type">
                Loại sản phẩm
              </label>
              <select
                id="add-size-type"
                value={sizeType}
                onChange={(e) => setSizeType(e.target.value)}
                className={fieldClass}
                required
                disabled={categoryTypesLoading || categoryTypes.length === 0}
              >
                <option value="">
                  {categoryTypesLoading
                    ? "Đang tải loại danh mục..."
                    : "Chọn loại danh mục"}
                </option>
                {categoryTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {categoryTypesError ? (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {categoryTypesError}
                </p>
              ) : categoryTypes.length === 0 && !categoryTypesLoading ? (
                <p className="mt-1 text-sm text-slate-500">
                  Hãy tạo danh mục trước khi thêm kích thước.
                </p>
              ) : null}
            </div>
            <div>
              <label className={labelClass} htmlFor="add-size-value">
                Giá trị size
              </label>
              <input
                id="add-size-value"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="add-size-description">
                Mô tả
              </label>
              <input
                id="add-size-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={fieldClass}
                required
              />
            </div>
            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}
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
              disabled={
                loading ||
                categoryTypesLoading ||
                categoryTypes.length === 0 ||
                Boolean(categoryTypesError)
              }
              className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Đang lưu..." : "Thêm kích thước"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSize;
