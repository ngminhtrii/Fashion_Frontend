import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { FiArrowLeft, FiSave, FiZap, FiRefreshCw } from "react-icons/fi";
import { blogAdminApi } from "../../../repositories/blog.repository";
import BlogMarkdown from "../../../components/blog/BlogMarkdown";
import type {
  ArticleStatus,
  BlogAiGenerateInput,
  BlogAiGenerated,
  BlogContentType,
} from "../../../models/blog.model";

const TONES = [
  "minimal luxury",
  "streetwear",
  "casual elegant",
  "sporty chic",
  "editorial high-fashion",
];

const CONTENT_TYPES: { value: BlogContentType; label: string }[] = [
  { value: "styling_guide", label: "Styling guide" },
  { value: "fashion_blog", label: "Fashion blog" },
  { value: "trend_article", label: "Trend article" },
  { value: "seo_article", label: "SEO article" },
  { value: "product_marketing", label: "Product marketing" },
  { value: "outfit_inspiration", label: "Outfit inspiration" },
];

const inputCls =
  "mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/10";

const BlogArticleEditorPage: React.FC = () => {
  const confirm = useConfirm();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === "new";
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [loading, setLoading] = useState(!isNew);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const [aiInput, setAiInput] = useState<BlogAiGenerateInput>({
    topic: "",
    tone: "minimal luxury",
    audience: "nam 18-30, yêu thời trang tối giản",
    contentType: "styling_guide",
    language: "vi",
    season: "hè",
    gender: "nam",
    style: "contemporary",
    length: "medium",
  });

  const [generated, setGenerated] = useState<BlogAiGenerated | null>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    status: "draft" as ArticleStatus,
    coverImageUrl: "",
    readTimeMinutes: 5,
    ctaText: "",
    ctaLink: "/products",
    metaTitle: "",
    metaDescription: "",
    keywords: "",
    seoScore: 0,
    productIds: [] as string[],
    isFeatured: false,
  });

  const loadArticle = useCallback(async () => {
    if (isNew) return;
    try {
      setLoading(true);
      const data = await blogAdminApi.getArticle(id!);
      setForm({
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        status: data.status,
        coverImageUrl: data.coverImageUrl ?? "",
        readTimeMinutes: data.readTimeMinutes,
        ctaText: data.ctaText ?? "",
        ctaLink: data.ctaLink ?? "/products",
        metaTitle: data.seo?.metaTitle ?? "",
        metaDescription: data.seo?.metaDescription ?? "",
        keywords: (data.seo?.keywords ?? []).join(", "),
        seoScore: data.seo?.seoScore ?? 0,
        productIds: data.productIds,
        isFeatured: data.isFeatured,
      });
    } catch {
      toast.error("Không tải được bài viết");
    } finally {
      setLoading(false);
    }
  }, [id, isNew]);

  useEffect(() => {
    void loadArticle();
  }, [loadArticle]);

  const payload = useMemo(
    () => ({
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      content: form.content,
      status: form.status,
      coverImageUrl: form.coverImageUrl || null,
      readTimeMinutes: form.readTimeMinutes,
      ctaText: form.ctaText,
      ctaLink: form.ctaLink,
      productIds: form.productIds,
      isFeatured: form.isFeatured,
      seo: {
        metaTitle: form.metaTitle || form.title,
        metaDescription: form.metaDescription || form.excerpt,
        keywords: form.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        seoScore: form.seoScore,
        internalLinks: [] as string[],
      },
    }),
    [form],
  );

  const scheduleAutosave = () => {
    if (isNew) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void handleSave(true);
    }, 4000);
  };

  const handleGenerate = async () => {
    if (!aiInput.topic.trim()) {
      toast.error("Nhập chủ đề bài viết");
      return;
    }
    try {
      setGenerating(true);
      const result = await blogAdminApi.generate(aiInput);
      setGenerated(result);
      setForm((f) => ({
        ...f,
        title: result.title,
        slug: result.slug,
        excerpt: result.excerpt,
        content: result.contentMarkdown,
        readTimeMinutes: result.readTimeMinutes,
        ctaText: result.ctaText,
        ctaLink: result.ctaLink,
        metaTitle: result.seo.metaTitle,
        metaDescription: result.seo.metaDescription,
        keywords: result.seo.keywords.join(", "),
        seoScore: result.seo.seoScore ?? 0,
        productIds: result.suggestedProductIds,
      }));
      toast.success("AI đã tạo nội dung — xem preview bên phải");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "AI generate thất bại",
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (silent = false) => {
    if (!silent) {
      const ok = await confirm({
        title: isNew ? "Xác nhận thêm" : "Xác nhận cập nhật",
        message: isNew
          ? `Lưu bản nháp "${form.title.trim() || "bài viết này"}"?`
          : `Lưu thay đổi bài viết "${form.title.trim() || "này"}"?`,
        confirmLabel: "Lưu",
      });
      if (!ok) return;
    }
    try {
      setSaving(true);
      if (isNew) {
        const created = await blogAdminApi.create(payload);
        toast.success("Đã lưu bản nháp");
        navigate(`/admin/blog/${created.id}`, { replace: true });
      } else {
        await blogAdminApi.update(id!, payload);
        if (!silent) toast.success("Đã lưu");
      }
    } catch {
      if (!silent) toast.error("Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    const ok = await confirm({
      title: "Xác nhận xuất bản",
      message: `Xuất bản bài viết "${form.title.trim() || "này"}"?`,
      confirmLabel: "Xuất bản",
    });
    if (!ok) return;
    setForm((f) => ({ ...f, status: "published" }));
    try {
      setSaving(true);
      const body = { ...payload, status: "published" as ArticleStatus };
      if (isNew) {
        const created = await blogAdminApi.create(body);
        toast.success("Đã xuất bản");
        navigate(`/admin/blog/${created.id}`, { replace: true });
      } else {
        await blogAdminApi.update(id!, body);
        toast.success("Đã xuất bản");
        void loadArticle();
      }
    } catch {
      toast.error("Xuất bản thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateDraftFromAi = async () => {
    if (!aiInput.topic.trim()) {
      toast.error("Generate trước hoặc nhập chủ đề");
      return;
    }
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Tạo bản nháp từ AI với chủ đề "${aiInput.topic.trim()}"?`,
      confirmLabel: "Tạo",
    });
    if (!ok) return;
    try {
      setSaving(true);
      const created = await blogAdminApi.createDraftFromAi(aiInput);
      toast.success("Đã tạo draft từ AI");
      navigate(`/admin/blog/${created.id}`, { replace: true });
    } catch {
      toast.error("Tạo draft thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-8 text-stone-500 text-sm">Đang tải editor...</p>;
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/admin/blog"
            className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900"
          >
            <FiArrowLeft /> Danh sách
          </Link>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-50"
            >
              <FiSave /> Lưu nháp
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Xuất bản
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AI panel */}
        <aside className="lg:col-span-3 space-y-4">
          <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-stone-900 flex items-center gap-2">
              <FiZap className="text-violet-600" /> AI Generator
            </h2>
            <label className="block mt-4 text-xs font-medium text-stone-600">
              Chủ đề
            </label>
            <input
              className={inputCls}
              value={aiInput.topic}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, topic: e.target.value }))
              }
            />
            <label className="block mt-3 text-xs font-medium text-stone-600">
              Tone
            </label>
            <select
              className={inputCls}
              value={aiInput.tone}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, tone: e.target.value }))
              }
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <label className="block mt-3 text-xs font-medium text-stone-600">
              Đối tượng
            </label>
            <input
              className={inputCls}
              value={aiInput.audience}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, audience: e.target.value }))
              }
            />
            <label className="block mt-3 text-xs font-medium text-stone-600">
              Loại content
            </label>
            <select
              className={inputCls}
              value={aiInput.contentType}
              onChange={(e) =>
                setAiInput((s) => ({
                  ...s,
                  contentType: e.target.value as BlogContentType,
                }))
              }
            >
              {CONTENT_TYPES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <label className="block mt-3 text-xs font-medium text-stone-600">
              Độ dài
            </label>
            <select
              className={inputCls}
              value={aiInput.length}
              onChange={(e) =>
                setAiInput((s) => ({
                  ...s,
                  length: e.target.value as BlogAiGenerateInput["length"],
                }))
              }
            >
              <option value="short">Ngắn</option>
              <option value="medium">Trung bình</option>
              <option value="long">Dài</option>
            </select>
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="mt-4 w-full rounded-xl bg-violet-700 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-60"
            >
              {generating ? "Đang generate..." : "Generate với Gemini"}
            </button>
            {isNew && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleCreateDraftFromAi()}
                className="mt-2 w-full rounded-xl border border-violet-200 py-2 text-sm text-violet-800 hover:bg-violet-50"
              >
                Lưu draft từ AI
              </button>
            )}
            {!isNew && (
              <button
                type="button"
                disabled={generating}
                onClick={() =>
                  void blogAdminApi
                    .regenerate(id!, aiInput)
                    .then(() => loadArticle())
                    .then(() => toast.success("Đã regenerate"))
                }
                className="mt-2 w-full inline-flex items-center justify-center gap-1 rounded-xl border border-stone-200 py-2 text-sm hover:bg-stone-50"
              >
                <FiRefreshCw /> Regenerate
              </button>
            )}
          </section>
          {form.seoScore > 0 && (
            <section className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-xs text-stone-500 uppercase tracking-wider">
                SEO score
              </p>
              <p className="text-3xl font-semibold text-stone-900 mt-1">
                {form.seoScore}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                ~{form.readTimeMinutes} phút đọc
              </p>
            </section>
          )}
        </aside>

        {/* Editor */}
        <main className="lg:col-span-5 space-y-4">
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <input
              className="w-full text-2xl font-semibold text-stone-900 border-0 focus:outline-none focus:ring-0 placeholder:text-stone-300"
              placeholder="Tiêu đề"
              value={form.title}
              onChange={(e) => {
                setForm((f) => ({ ...f, title: e.target.value }));
                scheduleAutosave();
              }}
            />
            <input
              className={inputCls}
              placeholder="Slug"
              value={form.slug}
              onChange={(e) => {
                setForm((f) => ({ ...f, slug: e.target.value }));
                scheduleAutosave();
              }}
            />
            <textarea
              className={`${inputCls} min-h-[80px]`}
              placeholder="Mô tả ngắn"
              value={form.excerpt}
              onChange={(e) => {
                setForm((f) => ({ ...f, excerpt: e.target.value }));
                scheduleAutosave();
              }}
            />
            <textarea
              className={`${inputCls} min-h-[320px] font-mono text-[13px]`}
              placeholder="Nội dung"
              value={form.content}
              onChange={(e) => {
                setForm((f) => ({ ...f, content: e.target.value }));
                scheduleAutosave();
              }}
            />
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2">
            <h3 className="text-sm font-semibold">SEO</h3>
            <input
              className={inputCls}
              placeholder="Tiêu đề SEO"
              value={form.metaTitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, metaTitle: e.target.value }))
              }
            />
            <textarea
              className={`${inputCls} min-h-[72px]`}
              placeholder="Mô tả SEO"
              value={form.metaDescription}
              onChange={(e) =>
                setForm((f) => ({ ...f, metaDescription: e.target.value }))
              }
            />
            <input
              className={inputCls}
              placeholder="Từ khóa SEO"
              value={form.keywords}
              onChange={(e) =>
                setForm((f) => ({ ...f, keywords: e.target.value }))
              }
            />
          </section>
        </main>

        {/* Preview */}
        <aside className="lg:col-span-4">
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
            <p className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-3">
              Live preview
            </p>
            {form.coverImageUrl && (
              <img
                src={form.coverImageUrl}
                alt=""
                className="w-full h-40 object-cover rounded-xl mb-4"
              />
            )}
            <h1 className="text-xl font-semibold text-stone-900 leading-snug">
              {form.title || "Tiêu đề"}
            </h1>
            <p className="text-sm text-stone-500 mt-2">{form.excerpt}</p>
            <BlogMarkdown
              content={form.content || "_Nội dung được tạo bởi AI..._"}
              className="mt-6"
            />
            {form.ctaText && (
              <Link
                to={form.ctaLink || "/products"}
                className="mt-6 inline-block rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white"
              >
                {form.ctaText}
              </Link>
            )}
            {generated?.faqs?.length ? (
              <div className="mt-8 border-t border-stone-100 pt-4">
                <p className="text-xs font-semibold uppercase text-stone-500">
                  FAQ gợi ý
                </p>
                {generated.faqs.map((f) => (
                  <div key={f.question} className="mt-3">
                    <p className="text-sm font-medium text-stone-900">
                      {f.question}
                    </p>
                    <p className="text-sm text-stone-600 mt-1">{f.answer}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default BlogArticleEditorPage;
