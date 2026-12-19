import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ProductCard from "./product/ProductCard";
import type { Product } from "../../models/product.model";
import type { ProductListApiResponse } from "../../models/response/product-list-api-response.model";
import type { Category } from "../../models/category.model";
import { productPublicService } from "../../repositories/product.repository";
import { categoryPublicApi } from "../../repositories/category-public.repository";
import OptimizedBannerImg from "../../components/media/OptimizedBannerImg";

const mapSortToApi = (sort: string): string => {
  if (sort === "price-asc") return "price_asc";
  if (sort === "price-desc") return "price_desc";
  if (sort === "popular" || sort === "best_selling" || sort === "best-selling")
    return "best_selling";
  if (sort === "rating") return "rating";
  if (sort === "newest") return "newest";
  return "newest";
};

const ProductListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [categoryLoading, setCategoryLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const categorySlug = (searchParams.get("categorySlug") || "").trim();
  const searchKeyword = (
    searchParams.get("search") ||
    searchParams.get("name") ||
    ""
  )
    .trim()
    .toLowerCase();
  const sortParam = searchParams.get("sort") || "newest";
  const sort =
    sortParam === "popular" || sortParam === "best-selling"
      ? "best_selling"
      : sortParam;
  const page = Number(searchParams.get("page") || "1");
  const limit = 12;

  const modernFontStack =
    "'Be Vietnam Pro', 'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";

  const apiSort = mapSortToApi(sort);

  const breadcrumbTitle = useMemo(() => {
    if (categorySlug && category) {
      return category.name;
    }
    if (sort === "best_selling" || sort === "best-selling")
      return "Hàng bán chạy";
    if (sort === "rating") return "Đánh giá cao";
    if (sort === "newest") return "Hàng mới";
    return "Tất cả sản phẩm";
  }, [categorySlug, category, sort]);

  const displayTitle =
    categorySlug && category
      ? category.bannerTitle?.trim() || category.name
      : breadcrumbTitle;
  const displaySubtitle =
    categorySlug && category ? category.bannerSubtitle?.trim() || "" : "";

  useEffect(() => {
    if (!categorySlug) {
      setCategory(null);
      setCategoryError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setCategoryLoading(true);
        setCategoryError(null);
        const c = await categoryPublicApi.getBySlug(categorySlug);
        if (!cancelled) setCategory(c);
      } catch {
        if (!cancelled) {
          setCategory(null);
          setCategoryError("Không tìm thấy danh mục");
        }
      } finally {
        if (!cancelled) setCategoryLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const params: Record<string, string | number | boolean> = {
          page,
          limit,
          sort: apiSort,
          isActive: true,
        };
        if (categorySlug) params.categorySlug = categorySlug;
        if (searchKeyword) params.search = searchKeyword;

        const response = await productPublicService.getProducts(params);
        const payload = response.data as ProductListApiResponse;
        const productList = Array.isArray(payload.products)
          ? payload.products
          : Array.isArray(payload.data)
            ? payload.data
            : [];
        const totalItems =
          (payload as { pagination?: { total?: number } }).pagination?.total ??
          productList.length;
        if (!cancelled) {
          setProducts(productList);
          setTotal(
            typeof totalItems === "number" ? totalItems : productList.length,
          );
        }
      } catch (fetchError) {
        if (!cancelled) {
          setProducts([]);
          setTotal(0);
          setError("Không thể tải danh sách sản phẩm");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [categorySlug, page, limit, apiSort, searchKeyword]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const updateParams = (next: Record<string, string>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([k, v]) => {
      if (v === "") params.delete(k);
      else params.set(k, v);
    });
    setSearchParams(params);
  };

  const showCategoryHero = Boolean(categorySlug);
  const bannerSrc =
    category?.bannerImageUrl?.trim() || (categorySlug ? undefined : null);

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
        <span className="text-gray-900 font-semibold normal-case">
          {breadcrumbTitle}
        </span>
      </div>

      {showCategoryHero ? (
        <section className="container mx-auto px-4">
          {categoryLoading ? (
            <div className="relative rounded-2xl overflow-hidden bg-gray-100 h-[300px] md:h-[380px] flex items-center justify-center text-gray-500">
              Đang tải banner...
            </div>
          ) : categoryError ? (
            <div className="relative rounded-2xl overflow-hidden bg-red-50 border border-red-100 h-[200px] flex items-center justify-center text-red-600 text-sm px-4 text-center">
              {categoryError}
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-gray-100">
              {bannerSrc ? (
                <OptimizedBannerImg
                  src={bannerSrc}
                  alt={displayTitle}
                  className="w-full h-[300px] md:h-[380px] object-cover"
                  loading="eager"
                  fetchPriority="high"
                />
              ) : (
                <div
                  className="w-full h-[300px] md:h-[380px] bg-gradient-to-br from-slate-200 via-slate-100 to-blue-50"
                  role="img"
                  aria-label={displayTitle}
                />
              )}
              <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-14">
                <h1 className="text-4xl md:text-6xl font-black tracking-tight text-blue-900 leading-none">
                  {displayTitle}
                </h1>
                {displaySubtitle ? (
                  <p className="text-xl md:text-3xl font-semibold text-blue-700 mt-3 tracking-[0.08em]">
                    {displaySubtitle}
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="container mx-auto px-4">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200 py-16 md:py-20 px-6 md:px-14">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-blue-900 leading-none">
              {displayTitle}
            </h1>
            {sort === "best_selling" || sort === "best-selling" ? (
              <p className="text-lg md:text-2xl font-semibold text-blue-700 mt-3 tracking-[0.08em]">
                BEST SELLERS
              </p>
            ) : sort === "newest" ? (
              <p className="text-lg md:text-2xl font-semibold text-blue-700 mt-3 tracking-[0.08em]">
                NEW ARRIVALS
              </p>
            ) : sort === "rating" ? (
              <p className="text-lg md:text-2xl font-semibold text-blue-700 mt-3 tracking-[0.08em]">
                TOP RATED
              </p>
            ) : null}
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-10 md:py-12">
        <div className="flex items-center justify-between mb-7 md:mb-8 border-b border-gray-100 pb-4">
          <p className="text-gray-600 text-sm md:text-base">
            {loading
              ? "Đang tải..."
              : `Hiển thị ${products.length} / ${total} sản phẩm`}
          </p>
          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value, page: "1" })}
            className="border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="newest">Mới nhất</option>
            <option value="best_selling">Bán chạy</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
            <option value="rating">Đánh giá cao</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">
            Đang tải sản phẩm...
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-500">{error}</div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Không có sản phẩm phù hợp
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-7">
            {products.map((product: Product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() =>
                  navigate(`/product/${product.slug || product.id}`)
                }
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-12 md:mt-14">
            <button
              disabled={currentPage === 1}
              onClick={() => updateParams({ page: String(currentPage - 1) })}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Trước
            </button>
            <span className="text-sm md:text-base text-gray-700 font-medium">
              Trang {currentPage}/{totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => updateParams({ page: String(currentPage + 1) })}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Tiếp
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default ProductListPage;
