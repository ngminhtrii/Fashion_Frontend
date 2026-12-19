import React, { useEffect, useRef, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { brandApi } from "../../../repositories/brand.repository";

export interface EditBrandModel {
  id: string;
  name: string;
  description: string;
}

interface EditBrandProps {
  brand: EditBrandModel;
  onClose: () => void;
  onSuccess: () => void;
}

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const EditBrand: React.FC<EditBrandProps> = ({ brand, onClose, onSuccess }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: brand.name,
    description: brand.description,
  });
  const [loading, setLoading] = useState(false);
  const confirm = useConfirm();

  useEffect(() => {
    setFormData({ name: brand.name, description: brand.description });
  }, [brand.id, brand.name, brand.description]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    queueMicrotask(() =>
      panelRef.current?.querySelector<HTMLElement>("input")?.focus(),
    );
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi thương hiệu "${formData.name.trim() || brand.name}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    try {
      await brandApi.update(brand.id, formData);
      onSuccess();
      onClose();
    } catch {
      /* toast từ axios interceptor (axiosInstanceAuth) */
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-brand-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="edit-brand-title"
              className="text-sm font-semibold text-slate-800"
            >
              Cập nhật thương hiệu
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-500">
              {brand.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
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
              <label className={labelClass} htmlFor="edit-brand-name">
                Tên thương hiệu
              </label>
              <input
                id="edit-brand-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="organization"
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-brand-description">
                Mô tả
              </label>
              <textarea
                id="edit-brand-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={`${fieldClass} resize-y`}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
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

export default EditBrand;
