import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiClock } from "react-icons/fi";
import { blogPublicApi } from "../../../repositories/blog.repository";
import BlogMarkdown from "../../../components/blog/BlogMarkdown";
import type { BlogArticleDetail } from "../../../models/blog.model";

const BlogArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<BlogArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await blogPublicApi.getArticle(slug);
        if (!cancelled) setArticle(data);
      } catch {
        if (!cancelled) setError("Không tìm thấy bài viết");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-stone-500">
        Đang tải bài viết...
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-stone-600">{error ?? "Bài viết không tồn tại"}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-stone-900">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const cover =
    article.coverImageUrl ||
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80";

  return (
    <article className="bg-white min-h-screen">
      <div className="container mx-auto px-4 md:px-6 py-8 max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 mb-6"
        >
          <FiArrowLeft /> Tin thời trang
        </Link>
        {article.category && (
          <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
            {article.category.name}
          </p>
        )}
        <h1 className="text-3xl md:text-4xl font-semibold text-stone-900 mt-2 leading-tight">
          {article.title}
        </h1>
        <p className="flex items-center gap-2 text-sm text-stone-500 mt-3">
          <FiClock />
          {article.readTimeMinutes} phút đọc
          {article.publishedAt &&
            ` · ${new Date(article.publishedAt).toLocaleDateString("vi-VN")}`}
        </p>
        <p className="text-lg text-stone-600 mt-4 leading-relaxed">{article.excerpt}</p>
      </div>
      <img src={cover} alt={article.title} className="w-full max-h-[420px] object-cover" />
      <div className="container mx-auto px-4 md:px-6 py-10 max-w-3xl">
        <BlogMarkdown content={article.content} />
        {article.products.length > 0 && (
          <section className="mt-12 pt-8 border-t border-stone-200">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-stone-600 mb-4">
              Shop The Look
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {article.products.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  className="group rounded-xl border border-stone-200 overflow-hidden hover:border-stone-400 transition-colors"
                >
                  {p.imageUrl && (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-36 bg-stone-50 object-contain" />
                  )}
                  <p className="p-3 text-sm font-medium text-stone-900 group-hover:text-amber-900">
                    {p.name}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
        {article.ctaText && (
          <Link
            to={article.ctaLink || "/products"}
            className="mt-10 inline-flex rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-800"
          >
            {article.ctaText}
          </Link>
        )}
        {article.hashtags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {article.hashtags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-stone-100 text-sm text-stone-600"
              >
                #{tag.replace(/^#/, "")}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogArticlePage;
