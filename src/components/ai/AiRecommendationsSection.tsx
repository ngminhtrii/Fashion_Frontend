import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiCpu, FiRefreshCw } from "react-icons/fi";
import type { Product } from "../../models/product.model";
import type { AiRecommendationSource } from "../../models/ai.model";
import { aiRepository } from "../../repositories/ai.repository";
import { normalizeAiProducts } from "../../utils/normalize-ai-product";
import ProductCard from "../../pages/main/product/ProductCard";

interface AiRecommendationsSectionProps {
  productId?: string;
  limit?: number;
  title?: string;
  subtitle?: string;
  className?: string;
}

const AiRecommendationsSection: React.FC<AiRecommendationsSectionProps> = ({
  productId,
  limit = 8,
  title = "Gợi ý cho bạn",
  subtitle = "Được chọn bởi trợ lý AI dựa trên sở thích và xu hướng mua sắm",
  className = "",
}) => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [reason, setReason] = useState("");
  const [source, setSource] = useState<AiRecommendationSource | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await aiRepository.getRecommendations({ productId, limit });
      setProducts(normalizeAiProducts(data.products ?? []));
      setReason(data.reason ?? "");
      setSource(data.source ?? null);
    } catch (err: unknown) {
      console.error("[AI Recommendations]", err);
      const msg =
        typeof err === "object" &&
        err &&
        "response" in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message;
      setError(
        typeof msg === "string" ? msg : "Không thể tải gợi ý sản phẩm lúc này",
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [productId, limit]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!loading && !error && products.length === 0) {
    return null;
  }

  return (
    <section className={className} aria-labelledby="ai-recommendations-heading">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <HeaderBlock title={title} subtitle={subtitle} source={source} />
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:border-stone-500 hover:bg-stone-50 disabled:opacity-50"
          aria-label="Làm mới gợi ý"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {Array.from({ length: Math.min(limit, 5) }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-lg overflow-hidden border border-stone-200 bg-white"
            >
              <div className="aspect-square bg-stone-200" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-stone-200 rounded w-3/4" />
                <div className="h-4 bg-stone-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/80 px-6 py-10 text-center">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-4 text-sm font-semibold text-stone-800 hover:text-stone-950 underline-offset-2 hover:underline"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <>
          {reason ? (
            <p className="text-sm text-stone-600 mb-5 max-w-3xl leading-relaxed">
              {reason}
            </p>
          ) : null}
          <ProductGrid
            products={products}
            onSelect={(slug) => navigate(`/product/${slug}`)}
          />
        </>
      )}
    </section>
  );
};

function HeaderBlock({
  title,
  subtitle,
  source,
}: {
  title: string;
  subtitle: string;
  source: AiRecommendationSource | null;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-900">
          <FiCpu className="text-xs" />
          AI
        </span>
        {source === "fallback" ? (
          <span className="text-[11px] text-stone-500">Gợi ý phổ biến</span>
        ) : source === "ai" ? (
          <span className="text-[11px] text-stone-500">Gemini</span>
        ) : null}
      </div>
      <h2
        id="ai-recommendations-heading"
        className="text-2xl md:text-3xl font-semibold tracking-tight text-stone-900"
      >
        {title}
      </h2>
      <p className="text-sm text-stone-600 mt-1">{subtitle}</p>
    </div>
  );
}

function ProductGrid({
  products,
  onSelect,
}: {
  products: Product[];
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onClick={() => onSelect(product.slug || product.id)}
        />
      ))}
    </div>
  );
}

export default AiRecommendationsSection;
