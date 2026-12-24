import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { brandApi } from "../../../repositories/brand.repository";

export interface EditBrandModel {
  id: string;
  name: string;
  description: string;
  logo?: {
    url: string;
    publicId: string;
  };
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
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: brand.name,
    description: brand.description,
  });
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    setFormData({ name: brand.name, description: brand.description });
    setLogoFile(null);
    setRemoveLogo(false);
    setError(null);
  }, [brand.id, brand.name, brand.description]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl(null);
      return;
    }
    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile]);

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
    setError(null);
    try {
      await brandApi.update(
        brand.id,
        {
          name: formData.name.trim(),
          description: formData.description.trim(),
        },
        logoFile,
        removeLogo,
      );
      onSuccess();
      onClose();
    } catch (updateError) {
      const responseMessage = axios.isAxiosError<{ message?: string }>(
        updateError,
      )
        ? updateError.response?.data?.message
        : undefined;
      setError(
        responseMessage || "Cập nhật thương hiệu thất bại. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  };

  const displayedLogoUrl =
    logoPreviewUrl ?? (removeLogo ? null : brand.logo?.url ?? null);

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
                required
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
            <div>
              <label
                className={labelClass}
                htmlFor="edit-brand-logo"
              >
                Logo thương hiệu
              </label>
              {displayedLogoUrl ? (
                <div className="mb-3 flex justify-center rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <img
                    src={displayedLogoUrl}
                    alt={`Logo ${brand.name}`}
                    className="h-28 w-28 object-contain"
                  />
                </div>
              ) : (
                <div className="mb-3 flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
                  Chưa có logo
                </div>
              )}
              <input
                ref={logoInputRef}
                id="edit-brand-logo"
                type="file"
                accept="image/jpeg,image/png"
                disabled={loading}
                onChange={(e) => {
                  setLogoFile(e.target.files?.[0] ?? null);
                  setRemoveLogo(false);
                }}
                className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-slate-800"
              />
              <div className="mt-2 flex gap-3">
                {logoFile ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoFile(null);
                      if (logoInputRef.current) {
                        logoInputRef.current.value = "";
                      }
                    }}
                    disabled={loading}
                    className="text-sm font-medium text-slate-600 underline underline-offset-2 disabled:opacity-50"
                  >
                    Bỏ ảnh đã chọn
                  </button>
                ) : null}
                {brand.logo?.url && !logoFile ? (
                  <button
                    type="button"
                    onClick={() => setRemoveLogo((current) => !current)}
                    disabled={loading}
                    className="text-sm font-medium text-red-700 underline underline-offset-2 disabled:opacity-50"
                  >
                    {removeLogo ? "Giữ logo hiện tại" : "Xóa logo"}
                  </button>
                ) : null}
              </div>
            </div>
            {error ? (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {error}
              </p>
            ) : null}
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
