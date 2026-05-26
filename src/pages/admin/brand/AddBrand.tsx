import React, { useEffect, useId, useRef, useState } from "react";
import { HiOutlineTag } from "react-icons/hi2";
import { IoClose } from "react-icons/io5";
import { brandApi } from "../../../repositories/brand.repository";
import { getApiErrorMessage } from "../../../utils/api-error";

interface AddBrandProps {
  handleClose: () => void;
  onSuccess?: () => void;
}

const AddBrand: React.FC<AddBrandProps> = ({ handleClose, onSuccess }) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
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
  }, [handleClose]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await brandApi.create(formData);
      onSuccess?.();
      handleClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Thêm thương hiệu thất bại!"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="presentation"
      onClick={handleClose}
    >
      <div
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px] transition-opacity duration-200"
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-2xl shadow-slate-900/10 transition-transform duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 gap-3">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm">
                <HiOutlineTag className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
                >
                  Thêm thương hiệu
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Nhập tên và mô tả ngắn về thương hiệu
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="-m-1 shrink-0 rounded-full p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
              aria-label="Đóng"
            >
              <IoClose className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6">
          <div className="space-y-5">
            <div>
              <label
                htmlFor="add-brand-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Tên thương hiệu <span className="text-red-600">*</span>
              </label>
              <input
                id="add-brand-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                autoComplete="organization"
                // placeholder="Ví dụ: Nike, Zara…"
                className="block w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label
                htmlFor="add-brand-description"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Mô tả <span className="text-red-600">*</span>
              </label>
              <textarea
                id="add-brand-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                // placeholder="Giới thiệu ngắn về thương hiệu, phong cách hoặc đối tượng khách hàng…"
                className="block w-full resize-y rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 min-h-[100px]"
              />
            </div>
            {error && (
              <div
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
                role="alert"
              >
                {error}
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col-reverse gap-2 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:pointer-events-none disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
            >
              {loading ? "Đang thêm…" : "Thêm thương hiệu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBrand;
