import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { productApi } from "../../../repositories/product.repository";
import { variantApi } from "../../../repositories/variant.repository";
import { CATEGORY_TYPE_LABELS, type CategoryType } from "../../../repositories/mock-admin-data.repository";
import {
  categoryTypeLabel,
  resolveSizeCategoryType,
} from "../../../utils/categoryType";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  images?: { url: string; isMain?: boolean }[];
  category: { id: string; name: string; type: string };
  brand: { id: string; name: string };
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  isActive: boolean;
  variantSummary?: {
    total: number;
    active: number;
    colorCount: number;
    sizeCount: number;
    priceRange?: { min: number; max: number; isSinglePrice: boolean };
    discount?: { hasDiscount: boolean; maxPercent: number };
  };
}
interface ProductListPayload {
  data?: ProductItem[];
}

const TYPE_OPTIONS: { value: CategoryType; label: string }[] = Object.entries(
  CATEGORY_TYPE_LABELS
).map(([v, l]) => ({ value: v as CategoryType, label: l }));

const STOCK_STATUS_BADGE: Record<string, React.ReactNode> = {
  in_stock: (
    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">
      Còn hàng
    </span>
  ),
  low_stock: (
    <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-semibold">
      Sắp hết
    </span>
  ),
  out_of_stock: (
    <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs font-semibold">
      Hết hàng
    </span>
  ),
};

const TYPE_COLORS: Record<CategoryType, string> = {
  clothing: "bg-blue-100 text-blue-700",
  footwear: "bg-orange-100 text-orange-700",
  headwear: "bg-purple-100 text-purple-700",
  bag:      "bg-yellow-100 text-yellow-700",
  belt:     "bg-gray-200 text-gray-700",
};

const ProductVariantsPage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<CategoryType | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [variantCounts, setVariantCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    setLoading(true);
    productApi
      .getAll()
      .then(async (res) => {
        const payload = res.data as ProductListPayload;
        const prods: ProductItem[] = payload.data || [];
        setProducts(prods);
        // Đếm số variant active thực tế cho mỗi product
        const counts: Record<string, number> = {};
        await Promise.all(
          prods.map(async (p) => {
            const vRes = await variantApi.getByProductId(p.id);
            const b = vRes.data as {
              variants?: unknown[];
              data?: unknown[];
            };
            counts[p.id] = (b.variants ?? b.data ?? []).length;
          })
        );
        setVariantCounts(counts);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    const matchType = filterType
      ? resolveSizeCategoryType(p.category.type) === filterType
      : true;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSearch;
  });

  const getMainImage = (product: ProductItem) =>
    product.images?.find((i) => i.isMain)?.url ||
    product.images?.[0]?.url ||
    "";

  return (
    <div className="p-6 w-full font-sans">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 tracking-tight leading-snug">
            Quản Lý Biến Thể
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Chọn sản phẩm để xem và quản lý các biến thể (màu, size, giá)
          </p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap items-center gap-3 my-5">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm sản phẩm..."
          className="px-4 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-56"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType("")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              filterType === ""
                ? "bg-gray-800 text-white border-gray-800"
                : "bg-white text-gray-600 border-gray-300 hover:border-gray-500"
            }`}
          >
            Tất cả
          </button>
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterType(opt.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                filterType === opt.value
                  ? "bg-gray-800 text-white border-gray-800"
                  : "bg-white text-gray-600 border-gray-300 hover:border-gray-500"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          Đang tải sản phẩm...
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex items-center justify-center py-20 text-gray-400 text-sm">
          Không tìm thấy sản phẩm nào
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((product) => {
            const img = getMainImage(product);
            const varCount = variantCounts[product.id] ?? 0;
            const priceRange = product.variantSummary?.priceRange;

            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                {/* Thumbnail */}
                <div className="relative h-40 bg-gray-100 overflow-hidden">
                  {img ? (
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-300 text-sm">
                      Không có ảnh
                    </div>
                  )}
                  {/* Category badge overlay */}
                  <span
                    className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                      TYPE_COLORS[
                        resolveSizeCategoryType(product.category.type) ??
                          "clothing"
                      ] || "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {categoryTypeLabel(product.category.type)}
                  </span>
                  {/* Status */}
                  {!product.isActive && (
                    <span className="absolute top-2 right-2 bg-gray-700 text-white text-xs px-2 py-0.5 rounded-full">
                      Ẩn
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <h3 className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="text-xs text-gray-500">{product.brand.name}</div>

                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {STOCK_STATUS_BADGE[product.stockStatus] ?? null}
                    <span className="text-xs text-gray-500">
                      {varCount > 0 ? (
                        <span className="font-medium text-blue-600">{varCount} biến thể</span>
                      ) : (
                        <span className="text-red-400">Chưa có biến thể</span>
                      )}
                    </span>
                  </div>

                  {priceRange && (
                    <div className="text-xs text-gray-600">
                      {priceRange.isSinglePrice
                        ? `${priceRange.min.toLocaleString()}đ`
                        : `${priceRange.min.toLocaleString()}đ – ${priceRange.max.toLocaleString()}đ`}
                      {product.variantSummary?.discount?.hasDiscount && (
                        <span className="ml-1 text-red-500 font-medium">
                          -{product.variantSummary.discount.maxPercent}%
                        </span>
                      )}
                    </div>
                  )}

                  {/* CTA */}
                  <button
                    onClick={() => navigate(`/admin/products/variants/${product.id}`)}
                    className="mt-auto w-full py-2 bg-gray-800 hover:bg-gray-900 text-white text-sm rounded-lg transition font-medium"
                  >
                    Quản lý biến thể →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductVariantsPage;
