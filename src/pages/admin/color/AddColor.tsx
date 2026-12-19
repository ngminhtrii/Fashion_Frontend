import React, { useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { colorApi } from "../../../repositories/color.repository";

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

interface AddColorProps {
  handleClose: () => void;
  onSuccess?: () => void;
}

const AddColor: React.FC<AddColorProps> = ({ handleClose, onSuccess }) => {
  const [type, setType] = useState<"solid" | "half">("solid");
  const [name, setName] = useState("");
  const [code, setCode] = useState("#000000");
  const [color1, setColor1] = useState("");
  const [color2, setColor2] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Thêm màu "${name.trim() || "này"}"?`,
      confirmLabel: "Thêm",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      if (type === "solid") {
        await colorApi.create({ name, code, type });
      } else {
        await colorApi.create({ name, colors: [color1, color2], type });
      }
      if (onSuccess) onSuccess();
      handleClose();
    } catch {
      setError("Thêm màu thất bại!");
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
        aria-labelledby="add-color-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <h2 id="add-color-title" className="text-sm font-semibold text-slate-800">
            Thêm màu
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
              <label className={labelClass} htmlFor="add-color-name">
                Tên màu
              </label>
              <input
                id="add-color-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="add-color-type">
                Loại màu
              </label>
              <select
                id="add-color-type"
                value={type}
                onChange={(e) => setType(e.target.value as "solid" | "half")}
                className={fieldClass}
              >
                <option value="solid">Solid</option>
                <option value="half">Half</option>
              </select>
            </div>
            {type === "solid" ? (
              <div>
                <label className={labelClass} htmlFor="add-color-code">
                  Mã màu
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="add-color-code"
                    type="color"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
                    required
                  />
                  <span className="text-sm text-slate-600">{code}</span>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="add-color-1">
                    Màu 1
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="add-color-1"
                      type="color"
                      value={color1}
                      onChange={(e) => setColor1(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
                      required
                    />
                    <span className="text-sm text-slate-600">{color1}</span>
                  </div>
                </div>
                <div>
                  <label className={labelClass} htmlFor="add-color-2">
                    Màu 2
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="add-color-2"
                      type="color"
                      value={color2}
                      onChange={(e) => setColor2(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
                      required
                    />
                    <span className="text-sm text-slate-600">{color2}</span>
                  </div>
                </div>
              </div>
            )}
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
              disabled={loading}
              className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Đang lưu..." : "Thêm màu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddColor;
