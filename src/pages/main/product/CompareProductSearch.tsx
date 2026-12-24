import React, { useEffect, useState } from "react";
import { productPublicService } from "../../../repositories/product.repository";
import type { CompareCandidate } from "../../../models/product-compare.model";

interface CompareProductSearchProps {
  categoryType: string;
  excludeSlugs: string[];
  onPick: (product: CompareCandidate) => void;
}

const CompareProductSearch: React.FC<CompareProductSearchProps> = ({
  categoryType,
  excludeSlugs,
  onPick,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CompareCandidate[]>([]);
  const [loading, setLoading] = useState(false);

  const excludeKey = excludeSlugs.join(",");

  useEffect(() => {
    if (!categoryType) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await productPublicService.searchCompareProducts({
          type: categoryType,
          q: query.trim() || undefined,
          exclude: excludeKey || undefined,
        });
        if (!cancelled) setResults(response.data ?? []);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [categoryType, query, excludeKey]);

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={`Tìm sản phẩm loại ${categoryType}`}
        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-400"
      />
      <div className="max-h-64 space-y-2 overflow-y-auto">
        {loading ? (
          <p className="text-sm text-slate-500">Đang tìm...</p>
        ) : results.length === 0 ? (
          <p className="text-sm text-slate-500">Không có sản phẩm cùng loại.</p>
        ) : (
          results.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onPick(product)}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 text-left hover:bg-slate-50"
            >
              <img
                src={product.imageUrl || "/placeholder.jpg"}
                alt=""
                className="h-12 w-12 rounded-lg bg-slate-50 object-contain p-1"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900">
                  {product.name}
                </span>
                <span className="block text-xs text-slate-500">
                  {product.categoryName}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default CompareProductSearch;
