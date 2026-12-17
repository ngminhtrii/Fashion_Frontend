import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import {
  homepageSettingsApi,
  uploadBannerFile,
} from "../../../repositories/homepage-settings.repository";
import type { HomepageSettings } from "../../../models/homepage-settings.model";

const emptyForm: Omit<HomepageSettings, "updatedAt"> = {
  id: "default",
  heroTitle: "",
  heroSubtitle: "",
  heroImageUrl: "",
  heroButtonText: "",
  heroButtonLink: "/products",
  sideTitle: "",
  sideSubtitle: "",
  sideImageUrl: "",
};

const inputClass =
  "mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const fileInputClass =
  "block w-full cursor-pointer text-xs text-slate-600 file:mr-2 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white file:transition-colors file:duration-200 hover:file:bg-slate-800";

type SettingsImageFieldProps = {
  label: string;
  hint: string;
  value: string;
  previewAlt: string;
  previewMaxClass: string;
  uploading: boolean;
  uploadError: string | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  fileInputId: string;
};

const SettingsImageField: React.FC<SettingsImageFieldProps> = ({
  label,
  hint,
  value,
  previewAlt,
  previewMaxClass,
  uploading,
  uploadError,
  onFileChange,
  onClear,
  fileInputId,
}) => (
  <div>
    <span className="block text-sm font-medium text-slate-700">{label}</span>
    <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>
    {value.trim() ? (
      <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 ring-1 ring-slate-200/80">
        <img
          src={value}
          alt={previewAlt}
          className={`w-full object-cover ${previewMaxClass}`}
          loading="lazy"
        />
      </div>
    ) : (
      <p className="mt-2 text-xs text-slate-500">Chưa có ảnh.</p>
    )}
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input
        id={fileInputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg,image/*"
        disabled={uploading}
        className={fileInputClass}
        onChange={onFileChange}
      />
      {uploading && (
        <span className="text-xs text-slate-500">Đang tải ảnh...</span>
      )}
    </div>
    {uploadError && (
      <p className="mt-2 text-sm text-red-600" role="alert">
        {uploadError}
      </p>
    )}
    {value.trim() ? (
      <button
        type="button"
        onClick={onClear}
        className="mt-2 cursor-pointer text-xs font-medium text-slate-600 underline decoration-slate-400 underline-offset-2 transition-colors duration-200 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
      >
        Gỡ ảnh (bấm Lưu thay đổi để cập nhật trang chủ)
      </button>
    ) : null}
  </div>
);

const HomepageSettingsPage: React.FC = () => {
  const confirm = useConfirm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingSide, setUploadingSide] = useState(false);
  const [heroUploadError, setHeroUploadError] = useState<string | null>(null);
  const [sideUploadError, setSideUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await homepageSettingsApi.getPublic();
        if (!cancelled) {
          setForm({
            id: data.id,
            heroTitle: data.heroTitle,
            heroSubtitle: data.heroSubtitle,
            heroImageUrl: data.heroImageUrl,
            heroButtonText: data.heroButtonText,
            heroButtonLink: data.heroButtonLink || "/products",
            sideTitle: data.sideTitle,
            sideSubtitle: data.sideSubtitle,
            sideImageUrl: data.sideImageUrl,
          });
        }
      } catch {
        if (!cancelled) toast.error("Không tải được cấu hình trang chủ");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onChange =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };

  const handleHeroFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    setHeroUploadError(null);
    try {
      const { url } = await uploadBannerFile(file);
      setForm((f) => ({ ...f, heroImageUrl: url }));
      toast.success("Đã tải ảnh hero lên");
    } catch {
      setHeroUploadError("Tải ảnh banner thất bại.");
      toast.error("Tải ảnh thất bại");
    } finally {
      setUploadingHero(false);
      e.target.value = "";
    }
  };

  const handleSideFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSide(true);
    setSideUploadError(null);
    try {
      const { url } = await uploadBannerFile(file);
      setForm((f) => ({ ...f, sideImageUrl: url }));
      toast.success("Đã tải ảnh cột phụ lên");
    } catch {
      setSideUploadError("Tải ảnh banner thất bại.");
      toast.error("Tải ảnh thất bại");
    } finally {
      setUploadingSide(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: "Lưu cấu hình trang chủ?",
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setSaving(true);
    setSaveError(null);
    try {
      const saved = await homepageSettingsApi.updateAdmin({
        heroTitle: form.heroTitle,
        heroSubtitle: form.heroSubtitle,
        heroImageUrl: form.heroImageUrl,
        heroButtonText: form.heroButtonText,
        heroButtonLink: form.heroButtonLink,
        sideTitle: form.sideTitle,
        sideSubtitle: form.sideSubtitle,
        sideImageUrl: form.sideImageUrl,
      });
      setForm((prev) => ({
        ...prev,
        id: saved.id,
        heroTitle: saved.heroTitle,
        heroSubtitle: saved.heroSubtitle,
        heroImageUrl: saved.heroImageUrl,
        heroButtonText: saved.heroButtonText,
        heroButtonLink: saved.heroButtonLink || "/products",
        sideTitle: saved.sideTitle,
        sideSubtitle: saved.sideSubtitle,
        sideImageUrl: saved.sideImageUrl,
      }));
      toast.success("Đã lưu cấu hình trang chủ");
    } catch {
      setSaveError("Lưu cấu hình trang chủ thất bại.");
      toast.error("Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
        <div className="w-full min-w-0 px-0 py-2 sm:py-4">
          <div className="flex items-center gap-3 text-slate-600">
            <div
              className="h-9 w-9 shrink-0 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800"
              aria-hidden
            />
            <p className="text-sm font-medium text-slate-700">
              Đang tải cấu hình...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Banner
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Cấu hình banner trang chủ
          </p>
        </div>

        {saveError && (
          <div
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {saveError}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50/90 px-5 py-4 sm:px-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
                  Banner chính
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Banner chính trang chủ
                </p>
              </div>
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="hp-hero-title"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Tiêu đề
                    </label>
                    <input
                      id="hp-hero-title"
                      className={inputClass}
                      value={form.heroTitle}
                      onChange={onChange("heroTitle")}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="hp-hero-sub"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Mô tả
                    </label>
                    <textarea
                      id="hp-hero-sub"
                      className={`${inputClass} min-h-[88px] resize-y`}
                      value={form.heroSubtitle}
                      onChange={onChange("heroSubtitle")}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <SettingsImageField
                      label="Ảnh banner chính"
                      hint="Chỉ tải lên từ máy. Ảnh được lưu trên máy chủ."
                      value={form.heroImageUrl}
                      previewAlt="Xem trước banner chính"
                      previewMaxClass="max-h-48"
                      uploading={uploadingHero}
                      uploadError={heroUploadError}
                      fileInputId="hp-hero-file"
                      onFileChange={handleHeroFile}
                      onClear={() =>
                        setForm((f) => ({ ...f, heroImageUrl: "" }))
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hp-hero-btn-text"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Button
                    </label>
                    <input
                      id="hp-hero-btn-text"
                      className={inputClass}
                      value={form.heroButtonText}
                      onChange={onChange("heroButtonText")}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hp-hero-btn-link"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Link button
                    </label>
                    <input
                      id="hp-hero-btn-link"
                      className={inputClass}
                      value={form.heroButtonLink}
                      onChange={onChange("heroButtonLink")}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50/90 px-5 py-4 sm:px-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
                  Banner phụ
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Banner phụ trang chủ
                </p>
              </div>
              <div className="space-y-4 p-5 sm:p-6">
                <div>
                  <label
                    htmlFor="hp-side-title"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Tiêu đề
                  </label>
                  <input
                    id="hp-side-title"
                    className={inputClass}
                    value={form.sideTitle}
                    onChange={onChange("sideTitle")}
                  />
                </div>
                <div>
                  <label
                    htmlFor="hp-side-sub"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Mô tả
                  </label>
                  <textarea
                    id="hp-side-sub"
                    className={`${inputClass} min-h-[80px] resize-y`}
                    value={form.sideSubtitle}
                    onChange={onChange("sideSubtitle")}
                  />
                </div>
                <SettingsImageField
                  label="Ảnh banner phụ"
                  hint="Chỉ tải lên từ máy. Ảnh được lưu trên máy chủ."
                  value={form.sideImageUrl}
                  previewAlt="Xem trước banner phụ"
                  previewMaxClass="max-h-40"
                  uploading={uploadingSide}
                  uploadError={sideUploadError}
                  fileInputId="hp-side-file"
                  onFileChange={handleSideFile}
                  onClear={() => setForm((f) => ({ ...f, sideImageUrl: "" }))}
                />
              </div>
            </section>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HomepageSettingsPage;
