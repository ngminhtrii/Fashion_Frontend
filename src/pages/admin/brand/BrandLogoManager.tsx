import { useCallback, useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { HiOutlinePhoto } from "react-icons/hi2";
import { IoClose } from "react-icons/io5";
import { brandApi } from "../../../repositories/brand.repository";

type BrandLogo = {
  url: string;
  publicId?: string;
};

type BrandApiLogo = {
  logoUrl?: string | null;
  logoPublicId?: string | null;
  logo_url?: string | null;
  logo_public_id?: string | null;
  logo?: { url?: string; publicId?: string };
};

const fileInputClass =
  "block w-full cursor-pointer text-xs text-slate-600 file:mr-2 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white file:transition-colors file:duration-200 hover:file:bg-slate-800 disabled:opacity-50";

const parseLogoFromBrand = (
  brand: BrandApiLogo | undefined,
): BrandLogo | null => {
  const logoUrl =
    brand?.logo?.url || brand?.logoUrl || brand?.logo_url || null;
  if (!logoUrl) return null;
  return {
    url: logoUrl,
    publicId:
      brand?.logo?.publicId ||
      brand?.logoPublicId ||
      brand?.logo_public_id ||
      "",
  };
};

const BrandLogoManager = ({
  brandId,
  brandName,
  logo: initialLogo,
  onClose,
  onSuccess,
}: {
  brandId: string;
  brandName: string;
  logo?: BrandLogo;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const confirm = useConfirm();
  const titleId = useId();
  const fileInputId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [logo, setLogo] = useState<BrandLogo | null>(initialLogo ?? null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBrandLogo = useCallback(async () => {
    setFetching(true);
    try {
      const res = await brandApi.getBrandById(brandId);
      const brand = res.data?.data as BrandApiLogo | undefined;
      setLogo(parseLogoFromBrand(brand));
    } catch {
      setError("Không tải được thông tin logo.");
    } finally {
      setFetching(false);
    }
  }, [brandId]);

  useEffect(() => {
    setLogo(initialLogo ?? null);
  }, [initialLogo, brandId]);

  useEffect(() => {
    void fetchBrandLogo();
  }, [fetchBrandLogo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, loading]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setError(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Vui lòng chọn một ảnh.");
      return;
    }
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Tải logo cho thương hiệu "${brandName}"?`,
      confirmLabel: "Tải lên",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("logo", selectedFile);
      await brandApi.uploadLogo(brandId, formData);
      setSelectedFile(null);
      await fetchBrandLogo();
      onSuccess();
      toast.success("Đã tải logo lên");
    } catch {
      setError("Tải logo thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (previewUrl && !logo?.url) {
      setSelectedFile(null);
      return;
    }
    if (!logo?.url) return;

    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Xóa logo thương hiệu "${brandName}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;

    setLoading(true);
    setError(null);
    try {
      await brandApi.removeLogo(brandId);
      setLogo(null);
      setSelectedFile(null);
      onSuccess();
      toast.success("Đã xóa logo");
    } catch {
      setError("Xóa logo thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const displayUrl = previewUrl || logo?.url;
  const busy = loading || fetching;
  const canRemoveSavedLogo = Boolean(logo?.url) && !previewUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="presentation"
      onClick={!busy ? onClose : undefined}
    >
      <div
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px]"
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-2xl shadow-slate-900/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 gap-3">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm">
                <HiOutlinePhoto className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
                >
                  Quản lý logo
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {brandName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="-m-1 shrink-0 rounded-full p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer disabled:opacity-50"
              aria-label="Đóng"
            >
              <IoClose className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </div>

        <div className="px-6 py-6">
          <p className="mb-4 text-sm text-slate-600">
            Tải ảnh PNG, JPG hoặc WebP. Logo hiển thị trên danh sách sản phẩm và
            bộ lọc.
          </p>

          {fetching ? (
            <p className="text-sm text-slate-500">Đang tải logo…</p>
          ) : (
            <div className="space-y-5">
              {displayUrl ? (
                <div className="flex justify-center">
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4 ring-1 ring-slate-200/80">
                    <img
                      src={displayUrl}
                      alt={`Logo ${brandName}`}
                      className="mx-auto h-28 w-28 object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                  <div>
                    <HiOutlinePhoto
                      className="mx-auto h-8 w-8 text-slate-400"
                      aria-hidden
                    />
                    <p className="mt-2 text-sm text-slate-500">Chưa có logo</p>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor={fileInputId}
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Chọn ảnh logo
                </label>
                <input
                  id={fileInputId}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg,image/*"
                  disabled={busy}
                  className={fileInputClass}
                  onChange={handleFileChange}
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
          )}

          <div className="mt-8 flex flex-col-reverse gap-2 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:pointer-events-none disabled:opacity-50"
            >
              Đóng
            </button>
            {canRemoveSavedLogo && (
              <button
                type="button"
                onClick={() => void handleRemove()}
                disabled={busy}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 transition-colors duration-200 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:pointer-events-none disabled:opacity-50"
              >
                {loading ? "Đang xóa…" : "Xóa logo"}
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleUpload()}
              disabled={busy || !selectedFile}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
            >
              {loading ? "Đang tải lên…" : "Tải logo lên"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandLogoManager;
