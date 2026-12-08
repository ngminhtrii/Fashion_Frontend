import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productSetApi } from "../../../repositories/product-set.repository";
import type { ProductSetSummary } from "../../../models/product-set.model";
import { formatProductSetPriceShort } from "../../../utils/product-set-display";

const modernFontStack =
  "'Be Vietnam Pro', 'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";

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
    <div
      className="min-h-screen bg-background text-foreground"
      style={{ fontFamily: modernFontStack }}
    >
      <div className="container mx-auto px-4 pt-6 pb-4 text-xs md:text-sm tracking-wide text-gray-500">
        <Link to="/" className="hover:text-gray-800 transition-colors">
          Trang chủ
        </Link>
        <span className="text-gray-300"> / </span>
        <span>Danh mục</span>
        <span className="text-gray-300"> / </span>
        <span className="text-gray-900 font-semibold normal-case">SET đồ</span>
      </div>

      <section className="container mx-auto px-4">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200 py-16 md:py-20 px-6 md:px-14">
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-blue-900 leading-none">
            SET đồ
          </h1>
          <p className="text-lg md:text-2xl font-semibold text-blue-700 mt-3 tracking-[0.08em]">
            OUTFIT SETS
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 md:py-12">
        <div className="mb-7 border-b border-gray-100 pb-4 md:mb-8">
          <p className="text-sm text-gray-600 md:text-base">
            {loading ? "Đang tải..." : `Hiển thị ${sets.length} SET đồ`}
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">
            Đang tải SET đồ...
          </div>
        ) : sets.length === 0 ? (
          <div className="py-12 text-center text-gray-500">Chưa có SET đồ</div>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-7 lg:grid-cols-4 xl:grid-cols-5">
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
      </section>
    </div>
  );
};

export default ProductSetListPage;
