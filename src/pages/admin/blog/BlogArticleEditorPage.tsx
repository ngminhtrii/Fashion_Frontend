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
import {
  FiArrowLeft,
  FiSave,
  FiZap,
  FiRefreshCw,
  FiImage,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { blogAdminApi } from "../../../repositories/blog.repository";
import { productApi } from "../../../repositories/product.repository";
import type { Product } from "../../../models/product.model";
import { parseApiList } from "../../../utils/apiList";
import BlogMarkdown from "../../../components/blog/BlogMarkdown";
import type {
  ArticleStatus,
  BlogAiGenerateInput,
  BlogAiGenerated,
} from "../../../models/blog.model";

const TONES = [
  "Tối giản, sang trọng",
  "Năng động, trẻ trung",
  "Thanh lịch, đời thường",
  "Thể thao, khỏe khoắn",
  "Sang trọng, giàu tính thời trang",
];

const CONTENT_TYPE_OPTIONS = [
  "Hướng dẫn phối đồ",
  "Bài viết thời trang",
  "Bài viết về xu hướng",
  "Giới thiệu sản phẩm",
  "Gợi ý trang phục",
];
const LEGACY_CONTENT_TYPE_LABELS: Record<string, string> = {
  styling_guide: "Hướng dẫn phối đồ",
  fashion_blog: "Bài viết thời trang",
  trend_article: "Bài viết về xu hướng",
  seo_article: "Bài viết chuyên sâu",
  product_marketing: "Giới thiệu sản phẩm",
  outfit_inspiration: "Gợi ý trang phục",
};
const LEGACY_TONE_LABELS: Record<string, string> = {
  "minimal luxury": "Tối giản, sang trọng",
  streetwear: "Năng động, trẻ trung",
  "casual elegant": "Thanh lịch, đời thường",
  "sporty chic": "Thể thao, khỏe khoắn",
  "editorial high-fashion": "Sang trọng, giàu tính thời trang",
};
const STYLE_OPTIONS = [
  "Hiện đại",
  "Tối giản",
  "Đường phố",
  "Đời thường",
  "Trang trọng",
  "Thể thao",
];
const LEGACY_STYLE_LABELS: Record<string, string> = {
  contemporary: "Hiện đại",
  minimal: "Tối giản",
  streetwear: "Đường phố",
  casual: "Đời thường",
  formal: "Trang trọng",
  sporty: "Thể thao",
};

const SEASONS = ["xuân", "hè", "thu", "đông"];
const GENDERS = [
  { value: "nam", label: "Nam" },
  { value: "nữ", label: "Nữ" },
  { value: "mọi giới tính", label: "Mọi giới tính" },
];
const MAX_LINKED_PRODUCTS = 4;

const inputCls =
  "mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const BlogArticleEditorPage: React.FC = () => {
  const confirm = useConfirm();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === "new";
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [loading, setLoading] = useState(!isNew);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [articleProducts, setArticleProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);

  const [aiInput, setAiInput] = useState<BlogAiGenerateInput>({
    topic: "",
    tone: "Tối giản, sang trọng",
    audience: "nam 18-30, yêu thời trang tối giản",
    contentType: "Hướng dẫn phối đồ",
    language: "vi",
    season: "hè",
    gender: "nam",
    style: "Hiện đại",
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
    hashtags: [] as string[],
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
        hashtags: data.hashtags ?? [],
        productIds: data.productIds,
        isFeatured: data.isFeatured,
      });
      setArticleProducts(
        data.products
          .filter((product) => product.id)
          .map((product) => ({
            id: product.id,
            name: product.name,
            slug: product.slug,
            mainImage: product.imageUrl ?? undefined,
          })),
      );
      setAiInput({
        topic: data.title,
        tone: data.tone
          ? LEGACY_TONE_LABELS[data.tone] ?? data.tone
          : "Tối giản, sang trọng",
        audience: data.audience ?? "nam 18-30, yêu thời trang tối giản",
        contentType:
          LEGACY_CONTENT_TYPE_LABELS[data.contentType] ?? data.contentType,
        language: "vi",
        season: data.season ?? "",
        gender:
          data.gender === "unisex"
            ? "mọi giới tính"
            : data.gender ?? "mọi giới tính",
        style: data.style
          ? LEGACY_STYLE_LABELS[data.style] ?? data.style
          : "Hiện đại",
        length: "medium",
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

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const response = await productApi.getAll({ limit: 200 });
        if (!active) return;
        setProducts(
          parseApiList<Product>(response.data).filter(
            (product) => product.isActive !== false && !product.deletedAt,
          ),
        );
      } catch {
        if (active) setProductsError("Không tải được danh sách sản phẩm");
      } finally {
        if (active) setProductsLoading(false);
      }
    };
    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const selectedProducts = useMemo(
    () =>
      form.productIds
        .map(
          (productId) =>
            products.find((product) => product.id === productId) ??
            articleProducts.find((product) => product.id === productId),
        )
        .filter((product): product is Product => Boolean(product)),
    [articleProducts, form.productIds, products],
  );
  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLocaleLowerCase();
    return products
      .filter(
        (product) =>
          !query ||
          product.name.toLocaleLowerCase().includes(query) ||
          (product.brand?.name ?? "").toLocaleLowerCase().includes(query) ||
          (product.category?.name ?? "").toLocaleLowerCase().includes(query),
      )
      .slice(0, 60);
  }, [productSearch, products]);

  const payload = useMemo(
    () => ({
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      content: form.content,
      status: form.status,
      coverImageUrl: form.coverImageUrl || null,
      contentType: aiInput.contentType,
      tone: aiInput.tone,
      audience: aiInput.audience,
      language: "vi",
      season: aiInput.season || null,
      gender: aiInput.gender || null,
      style: aiInput.style || null,
      readTimeMinutes: form.readTimeMinutes,
      hashtags: form.hashtags,
      ctaText: form.ctaText,
      ctaLink: form.ctaLink,
      productIds: form.productIds,
      isFeatured: form.isFeatured,
    }),
    [aiInput, form],
  );

  const scheduleAutosave = () => {
    if (isNew) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void handleSave(true);
    }, 4000);
  };

  const toggleProduct = (productId: string) => {
    setForm((current) => {
      const alreadySelected = current.productIds.includes(productId);
      if (!alreadySelected && current.productIds.length >= MAX_LINKED_PRODUCTS) {
        toast.error(`Chỉ có thể gắn tối đa ${MAX_LINKED_PRODUCTS} sản phẩm`);
        return current;
      }
      const productIds = alreadySelected
        ? current.productIds.filter((id) => id !== productId)
        : [...current.productIds, productId];
      return { ...current, productIds };
    });
  };

  const uploadCover = async (file: File) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh bìa không được vượt quá 5 MB");
      return;
    }
    try {
      setUploadingCover(true);
      const coverImageUrl = await blogAdminApi.uploadCoverImage(file);
      setForm((current) => ({ ...current, coverImageUrl }));
      toast.success("Đã tải ảnh bìa lên");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Tải ảnh bìa thất bại",
      );
    } finally {
      setUploadingCover(false);
    }
  };

  const handleUseProductImageAsCover = (product: Product) => {
    const image =
      product.mainImage ||
      product.images?.find((item) => item.isMain)?.url ||
      product.images?.[0]?.url;
    if (!image) {
      toast.error("Sản phẩm chưa có ảnh");
      return;
    }
    setForm((current) => ({ ...current, coverImageUrl: image }));
  };

  const handleGenerate = async () => {
    if (!aiInput.topic.trim()) {
      toast.error("Nhập chủ đề bài viết");
      return;
    }
    try {
      setGenerating(true);
      const result = await blogAdminApi.generate({
        ...aiInput,
        productIds: form.productIds,
      });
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
        hashtags: result.hashtags,
        productIds: result.suggestedProductIds,
      }));
      toast.success("AI đã tạo nội dung — xem bản xem trước bên phải");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Tạo nội dung bằng AI thất bại",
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
      toast.error("Nhập chủ đề trước khi tạo bản nháp");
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
      const created = await blogAdminApi.createDraftFromAi(
        { ...aiInput, productIds: form.productIds },
        form.coverImageUrl || undefined,
      );
      toast.success("Đã tạo bản nháp từ AI");
      navigate(`/admin/blog/${created.id}`, { replace: true });
    } catch {
      toast.error("Tạo bản nháp thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    try {
      setGenerating(true);
      await blogAdminApi.regenerate(id!, {
        ...aiInput,
        productIds: form.productIds,
      });
      await loadArticle();
      toast.success("Đã tạo lại nội dung bằng AI");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Tạo lại nội dung thất bại",
      );
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <p className="p-8 text-sm text-slate-500">Đang tải editor...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-50/80">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/admin/blog"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <FiArrowLeft /> Danh sách
          </Link>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving || uploadingCover}
              onClick={() => void handleSave()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiSave /> Lưu nháp
            </button>
            <button
              type="button"
              disabled={saving || uploadingCover}
              onClick={() => void handlePublish()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Xuất bản
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AI panel */}
        <aside className="lg:col-span-3 space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <FiZap className="text-violet-600" /> Tạo nội dung AI
            </h2>
            <label className="mt-4 block text-xs font-medium text-slate-600">
              Chủ đề
            </label>
            <input
              className={inputCls}
              value={aiInput.topic}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, topic: e.target.value }))
              }
            />
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Giọng văn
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
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Đối tượng
            </label>
            <input
              className={inputCls}
              value={aiInput.audience}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, audience: e.target.value }))
              }
            />
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Loại bài viết
            </label>
            <input
              className={inputCls}
              list="blog-content-type-options"
              placeholder="Nhập loại bài viết hoặc chọn gợi ý"
              value={aiInput.contentType}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, contentType: e.target.value }))
              }
            />
            <datalist id="blog-content-type-options">
              {CONTENT_TYPE_OPTIONS.map((contentType) => (
                <option key={contentType} value={contentType}>
                  {contentType}
                </option>
              ))}
            </datalist>
            <label className="mt-3 block text-xs font-medium text-slate-600">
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
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Mùa
            </label>
            <select
              className={inputCls}
              value={aiInput.season ?? ""}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, season: e.target.value }))
              }
            >
              <option value="">Không giới hạn mùa</option>
              {SEASONS.map((season) => (
                <option key={season} value={season}>
                  {season.charAt(0).toUpperCase() + season.slice(1)}
                </option>
              ))}
            </select>
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Đối tượng giới tính
            </label>
            <select
              className={inputCls}
              value={aiInput.gender ?? "mọi giới tính"}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, gender: e.target.value }))
              }
            >
              {GENDERS.map((gender) => (
                <option key={gender.value} value={gender.value}>
                  {gender.label}
                </option>
              ))}
            </select>
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Phong cách
            </label>
            <input
              className={inputCls}
              list="blog-style-options"
              placeholder="Nhập phong cách hoặc chọn gợi ý"
              value={aiInput.style ?? ""}
              onChange={(e) =>
                setAiInput((s) => ({ ...s, style: e.target.value }))
              }
            />
            <datalist id="blog-style-options">
              {STYLE_OPTIONS.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </datalist>
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="mt-4 w-full cursor-pointer rounded-xl border border-violet-700 bg-violet-700 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:border-violet-800 hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating ? "Đang tạo nội dung..." : "Tạo nội dung bằng AI"}
            </button>
            {isNew && (
              <button
                type="button"
                disabled={saving || uploadingCover}
                onClick={() => void handleCreateDraftFromAi()}
                className="mt-2 w-full cursor-pointer rounded-xl border border-violet-200 bg-white py-2 text-sm font-medium text-violet-800 transition-colors hover:bg-violet-50"
              >
                Tạo bản nháp từ AI
              </button>
            )}
            {!isNew && (
              <button
                type="button"
                disabled={generating}
                onClick={() => void handleRegenerate()}
                className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <FiRefreshCw /> Tạo lại bằng AI
              </button>
            )}
          </section>
        </aside>

        {/* Editor */}
        <main className="lg:col-span-5 space-y-4">
          <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <input
              className="w-full border-0 text-2xl font-semibold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-0"
              placeholder="Tiêu đề"
              value={form.title}
              onChange={(e) => {
                setForm((f) => ({ ...f, title: e.target.value }));
                scheduleAutosave();
              }}
            />
            <input
              className={inputCls}
              placeholder="Đường dẫn bài viết"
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
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Ảnh bìa bài viết
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Tải ảnh JPG, PNG hoặc WebP (tối đa 5 MB), hoặc dùng ảnh từ sản phẩm.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800">
                <FiImage />
                {uploadingCover ? "Đang tải ảnh..." : "Tải ảnh lên"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploadingCover}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void uploadCover(file);
                  }}
                />
              </label>
              {form.coverImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({ ...current, coverImageUrl: "" }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <FiX /> Gỡ ảnh
                </button>
              )}
            </div>
            <input
              className={inputCls}
              type="url"
              placeholder="Hoặc dán liên kết ảnh bìa"
              value={form.coverImageUrl}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  coverImageUrl: event.target.value,
                }))
              }
            />
            {form.coverImageUrl && (
              <img
                src={form.coverImageUrl}
                alt="Ảnh bìa bài viết"
                className="h-48 w-full rounded-lg border border-slate-200 object-cover"
              />
            )}
          </section>
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Sản phẩm liên quan
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Gắn tối đa {MAX_LINKED_PRODUCTS} sản phẩm. Lựa chọn này được
                  ưu tiên khi AI viết nội dung.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {form.productIds.length}/{MAX_LINKED_PRODUCTS}
              </span>
            </div>
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className={`${inputCls} pl-9`}
                placeholder="Tìm theo tên, thương hiệu hoặc danh mục"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
              />
            </div>
            {productsError && (
              <p className="text-sm text-rose-600" role="alert">
                {productsError}
              </p>
            )}
            {productsLoading ? (
              <p className="text-sm text-slate-500">
                Đang tải danh sách sản phẩm...
              </p>
            ) : filteredProducts.length ? (
              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {filteredProducts.map((product) => {
                  const image =
                    product.mainImage ||
                    product.images?.find((item) => item.isMain)?.url ||
                    product.images?.[0]?.url;
                  const selected = form.productIds.includes(product.id);
                  return (
                    <div
                      key={product.id}
                      className={`flex items-center gap-3 rounded-lg border p-2 ${
                        selected
                          ? "border-violet-300 bg-violet-50/60"
                          : "border-slate-100"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={
                          !selected &&
                          form.productIds.length >= MAX_LINKED_PRODUCTS
                        }
                        onChange={() => toggleProduct(product.id)}
                        aria-label={`Gắn sản phẩm ${product.name}`}
                        className="h-4 w-4 accent-violet-700"
                      />
                      {image ? (
                        <img
                          src={image}
                          alt=""
                          className="h-12 w-12 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-100 text-slate-400">
                          <FiImage />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {product.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {[product.brand?.name, product.category?.name]
                            .filter(Boolean)
                            .join(" · ") || "Sản phẩm"}
                        </p>
                      </div>
                      {image && (
                        <button
                          type="button"
                          onClick={() => handleUseProductImageAsCover(product)}
                          className="shrink-0 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-white"
                        >
                          Dùng ảnh bìa
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-sm text-slate-500">
                {products.length
                  ? "Không tìm thấy sản phẩm phù hợp"
                  : "Chưa có sản phẩm khả dụng"}
              </p>
            )}
            {selectedProducts.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {selectedProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => toggleProduct(product.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-3 py-1.5 text-xs font-medium text-violet-800 hover:bg-violet-200"
                    title="Bỏ gắn sản phẩm"
                  >
                    {product.name} <FiX />
                  </button>
                ))}
                {selectedProducts.length < form.productIds.length && (
                  <span className="self-center text-xs text-amber-700">
                    Một số sản phẩm đã chọn hiện không còn trong danh mục.
                  </span>
                )}
              </div>
            )}
          </section>
        </main>

        {/* Preview */}
        <aside className="lg:col-span-4">
          <section className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
              Xem trước
            </p>
            {form.coverImageUrl && (
              <img
                src={form.coverImageUrl}
                alt=""
                className="w-full h-40 object-cover rounded-xl mb-4"
              />
            )}
            <h1 className="text-xl font-semibold leading-snug text-slate-900">
              {form.title || "Tiêu đề"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{form.excerpt}</p>
            <BlogMarkdown
              content={form.content || "_Nội dung được tạo bởi AI..._"}
              className="mt-6"
            />
            {form.hashtags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {form.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                  >
                    #{tag.replace(/^#/, "")}
                  </span>
                ))}
              </div>
            )}
            {selectedProducts.length > 0 && (
              <div className="mt-8 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Sản phẩm được giới thiệu
                </p>
                <div className="mt-3 space-y-3">
                  {selectedProducts.map((product) => {
                    const image =
                      product.mainImage ||
                      product.images?.find((item) => item.isMain)?.url ||
                      product.images?.[0]?.url;
                    return (
                      <div key={product.id} className="flex items-center gap-3">
                        {image && (
                          <img
                            src={image}
                            alt=""
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        )}
                        <p className="text-sm font-medium text-slate-700">
                          {product.name}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {form.ctaText && (
              <Link
                to={form.ctaLink || "/products"}
                className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                {form.ctaText}
              </Link>
            )}
            {generated?.faqs?.length ? (
              <div className="mt-8 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Câu hỏi thường gặp
                </p>
                {generated.faqs.map((f) => (
                  <div key={f.question} className="mt-3">
                    <p className="text-sm font-medium text-slate-900">
                      {f.question}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{f.answer}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {generated?.imageSuggestions?.length ? (
              <div className="mt-8 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Gợi ý hình minh họa từ AI
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Đây là mô tả ý tưởng, không phải tệp ảnh.
                </p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
                  {generated.imageSuggestions.map((suggestion) => (
                    <li key={suggestion}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default BlogArticleEditorPage;
