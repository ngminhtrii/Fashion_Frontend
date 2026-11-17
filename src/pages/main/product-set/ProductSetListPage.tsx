import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productSetApi } from "../../../repositories/product-set.repository";
import type { ProductSetSummary } from "../../../models/product-set.model";
import { formatProductSetPriceShort } from "../../../utils/product-set-display";

const ProductSetListPage: React.FC = () => {
  const [sets, setSets] = useState<ProductSetSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { items } = await productSetApi.list({
          saleStatus: "selling",
          limit: 50,
        });
        setSets(items);
      } catch {
        setSets([]);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-foreground">SET đồ</h1>

      {loading ? (
        <p className="mt-10 text-muted-foreground">Đang tải...</p>
      ) : sets.length === 0 ? (
        <p className="mt-10 text-muted-foreground">Chưa có SET đồ</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
          {sets.map((set) => (
            <Link
              key={set.id}
              to={`/sets/${set.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:translate-y-[-4px] hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-muted">
                {set.coverImageUrl ? (
                  <img
                    src={set.coverImageUrl}
                    alt={set.name}
                    className="h-full w-full object-cover object-center transition-all duration-700 ease-in-out group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col p-4">
                {set.brandNames ? (
                  <span className="mb-1.5 text-sm font-medium text-muted-foreground">
                    {set.brandNames}
                  </span>
                ) : null}
                <h2 className="mb-2 line-clamp-2 flex-grow text-base font-bold leading-snug text-foreground md:text-lg">
                  {set.name}
                </h2>
                <div className="mt-auto pt-2">
                  <span className="text-base font-bold text-foreground md:text-lg">
                    {formatProductSetPriceShort(set)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSetListPage;
