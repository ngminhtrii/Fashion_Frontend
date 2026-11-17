import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productSetApi } from "../../../repositories/product-set.repository";
import type { ProductSetSummary } from "../../../models/product-set.model";
import { formatProductSetPriceShort } from "../../../utils/product-set-display";

type Props = {
  productId: string;
};

const ProductSetsOnProduct: React.FC<Props> = ({ productId }) => {
  const [sets, setSets] = useState<ProductSetSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) {
      setSets([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const items = await productSetApi.listByProduct(productId);
        if (!cancelled) setSets(items);
      } catch {
        if (!cancelled) setSets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  if (loading || sets.length === 0) return null;

  return (
    <section className="mt-16 border-t pt-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">SET đồ liên quan</h2>
        <Link
          to="/sets"
          className="text-sm text-slate-600 underline-offset-2 hover:underline"
        >
          Xem tất cả
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sets.map((set) => (
          <Link
            key={set.id}
            to={`/sets/${set.slug}`}
            className="flex gap-4 rounded-2xl border border-slate-200 p-3 transition hover:border-slate-400"
          >
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
              {set.coverImageUrl ? (
                <img
                  src={set.coverImageUrl}
                  alt={set.name}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="min-w-0">
              {set.brandNames ? (
                <p className="truncate text-xs font-medium text-slate-500">
                  {set.brandNames}
                </p>
              ) : null}
              <h3 className="truncate font-semibold text-slate-900">
                {set.name}
              </h3>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {formatProductSetPriceShort(set)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ProductSetsOnProduct;
