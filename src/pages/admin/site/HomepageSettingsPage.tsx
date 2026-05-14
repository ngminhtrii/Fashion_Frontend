import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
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

const HomepageSettingsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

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

  const uploadField =
    (field: "heroImageUrl" | "sideImageUrl") =>
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const { url } = await uploadBannerFile(file);
        setForm((f) => ({ ...f, [field]: url }));
        toast.success("Đã tải ảnh lên");
      } catch {
        toast.error("Tải ảnh thất bại");
      } finally {
        e.target.value = "";
      }
    };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await homepageSettingsApi.updateAdmin(form);
      toast.success("Đã lưu cấu hình trang chủ");
    } catch {
      toast.error("Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-600">Đang tải cấu hình...</div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Banner trang chủ</h1>
      <p className="text-sm text-slate-600 mb-8">
        Một bản ghi duy nhất: hero lớn và cột phụ. Ảnh lưu trên Cloudinary qua API
        upload.
      </p>
      <form onSubmit={handleSave} className="space-y-8">
        <section className="rounded-xl border border-slate-200 p-5 space-y-4 bg-white">
          <h2 className="font-semibold text-slate-800">Hero chính</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">Tiêu đề</label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={form.heroTitle}
                onChange={onChange("heroTitle")}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">Mô tả</label>
              <textarea
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm min-h-[72px]"
                value={form.heroSubtitle}
                onChange={onChange("heroSubtitle")}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">URL ảnh hero</label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={form.heroImageUrl}
                onChange={onChange("heroImageUrl")}
              />
              <input
                type="file"
                accept="image/*"
                className="mt-2 text-xs"
                onChange={uploadField("heroImageUrl")}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Nút — chữ</label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={form.heroButtonText}
                onChange={onChange("heroButtonText")}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Nút — link</label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={form.heroButtonLink}
                onChange={onChange("heroButtonLink")}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-5 space-y-4 bg-white">
          <h2 className="font-semibold text-slate-800">Cột phụ</h2>
          <div>
            <label className="text-xs font-medium text-slate-600">Tiêu đề</label>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              value={form.sideTitle}
              onChange={onChange("sideTitle")}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Mô tả</label>
            <textarea
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm min-h-[64px]"
              value={form.sideSubtitle}
              onChange={onChange("sideSubtitle")}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">URL ảnh</label>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              value={form.sideImageUrl}
              onChange={onChange("sideImageUrl")}
            />
            <input
              type="file"
              accept="image/*"
              className="mt-2 text-xs"
              onChange={uploadField("sideImageUrl")}
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-slate-900 text-white px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </form>
    </div>
  );
};

export default HomepageSettingsPage;
