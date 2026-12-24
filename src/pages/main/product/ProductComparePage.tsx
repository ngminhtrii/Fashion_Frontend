import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { productPublicService } from "../../../repositories/product.repository";
import CompareProductSearch from "./CompareProductSearch";
import {
  buildComparePath,
  parseComparePair,
  type CompareCandidate,
  type CompareResult,
} from "../../../models/product-compare.model";

const stockLabel: Record<string, string> = {
  in_stock: "Còn hàng",
  low_stock: "Sắp hết hàng",
  out_of_stock: "Hết hàng",
};

const formatPrice = (min: number | null, max: number | null) => {
  if (min == null || max == null) return "Chưa có giá";
  const minText = `${min.toLocaleString("vi-VN")}đ`;
  if (min === max) return minText;
  return `${minText} – ${max.toLocaleString("vi-VN")}đ`;
};

const cellBorder = "border border-slate-300";

const ProductComparePage: React.FC = () => {
  const { pair } = useParams<{ pair: string }>();
  const navigate = useNavigate();
  const slugs = useMemo(() => parseComparePair(pair), [pair]);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      if (slugs.length < 2 || slugs.length > 3) {
        setResult(null);
        setError("Chọn từ 2 đến 3 sản phẩm để so sánh.");
        setLoading(false);
        return;
      }
      try {
        const response = await productPublicService.compareProducts(slugs);
        if (!cancelled) setResult(response.data);
      } catch (err) {
        const message =
          (err as { response?: { data?: { message?: string } } }).response?.data
            ?.message || "Không so sánh được các sản phẩm này.";
        if (!cancelled) {
          setResult(null);
          setError(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [slugs]);

  const replaceSlugs = (next: string[]) => {
    if (next.length < 2) {
      navigate(next[0] ? `/product/${next[0]}` : "/products");
      return;
    }
    navigate(buildComparePath(next));
  };

  const addProduct = (product: CompareCandidate) => {
    if (!result || result.products.length >= 3) return;
    replaceSlugs([...result.products.map((item) => item.slug), product.slug]);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {loading ? (
        <p className="text-sm text-slate-500">Đang tải bảng so sánh...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : result ? (
        <section className="space-y-6">
          <div
            className="grid items-stretch"
            style={{
              gridTemplateColumns: `11rem repeat(${result.products.length}, minmax(0, 1fr))`,
            }}
          >
            <div />
            {result.products.map((product) => (
              <article
                key={product.id}
                className="mx-2 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <img
                  src={product.imageUrl || "/placeholder.jpg"}
                  alt={product.name}
                  className="mb-3 aspect-[3/4] w-full rounded-xl bg-slate-50 object-contain"
                />
                <h2 className="line-clamp-2 text-base font-semibold text-slate-900">
                  {product.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{product.brandName}</p>
                <p className="mt-2 text-lg font-bold text-red-600">
                  {formatPrice(product.minSalePrice, product.maxSalePrice)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {product.numReviews > 0
                    ? `${product.rating.toFixed(1)} (${product.numReviews} đánh giá)`
                    : "Chưa có đánh giá"}
                  {" · "}
                  {stockLabel[product.stockStatus] ?? "Không rõ tồn kho"}
                </p>
                <div className="mt-4 flex gap-2">
                  <Link
                    to={`/product/${product.slug}`}
                    className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white"
                  >
                    Xem chi tiết
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      replaceSlugs(
                        result.products
                          .map((item) => item.slug)
                          .filter((slug) => slug !== product.slug),
                      )
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
                  >
                    Bỏ
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                So sánh chi tiết sản phẩm
              </h2>
              {result.products.length < 3 ? (
                <button
                  type="button"
                  onClick={() => setShowSearch((open) => !open)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800"
                >
                  Thêm sản phẩm
                </button>
              ) : null}
            </div>
            {showSearch && result.products.length < 3 ? (
              <div className="mb-4 max-w-md">
                <CompareProductSearch
                  categoryType={result.categoryType}
                  excludeSlugs={result.products.map((item) => item.slug)}
                  onPick={addProduct}
                />
              </div>
            ) : null}
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-sm">
                <colgroup>
                  <col className="w-44" />
                  {result.products.map((product) => (
                    <col key={product.id} />
                  ))}
                </colgroup>
                <tbody>
                  {result.specs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={result.products.length + 1}
                        className={`${cellBorder} px-4 py-3 text-slate-500`}
                      >
                        Chưa có mục để so sánh.
                      </td>
                    </tr>
                  ) : (
                    result.specs.map((spec) => (
                      <tr key={spec.key}>
                        <th
                          className={`${cellBorder} bg-slate-50 px-4 py-3 text-left align-top font-medium text-slate-700`}
                        >
                          {spec.label}
                        </th>
                        {result.products.map((product, index) => (
                          <td
                            key={`${spec.key}-${product.id}`}
                            className={`${cellBorder} px-4 py-3 align-top font-normal text-slate-800`}
                          >
                            {spec.values[index]?.trim() || "—"}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default ProductComparePage;
