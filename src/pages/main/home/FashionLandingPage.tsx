import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiChevronRight,
  FiClock,
  FiTruck,
  FiRefreshCw,
  FiCreditCard,
  FiPhoneCall,
  FiStar,
} from "react-icons/fi";
import ProductCard from "../product/ProductCard";
import type { Product } from "../../../models/product.model";
import type { ProductListApiResponse } from "../../../models/response/product-list-api-response.model";
import { productPublicService } from "../../../repositories/product.repository";
import { normalizeListProducts } from "../../../utils/normalize-ai-product";
import { fashionHomeMockData } from "../../../mocks/fashionHomeMockData";
import { publicCouponService } from "../../../repositories/coupon.repository";
import type { Coupon } from "../../../models/coupon.model";
import type { HomepageSettings } from "../../../models/homepage-settings.model";
import { homepageSettingsApi } from "../../../repositories/homepage-settings.repository";
import OptimizedBannerImg from "../../../components/media/OptimizedBannerImg";
import AiRecommendationsSection from "../../../components/ai/AiRecommendationsSection";
import { blogPublicApi } from "../../../repositories/blog.repository";
import type { BlogNewsCard } from "../../../models/blog.model";

const FashionLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [featuredCoupons, setFeaturedCoupons] = useState<Coupon[]>([]);
  const [isLoadingCoupons, setIsLoadingCoupons] = useState<boolean>(true);
  const [homepageSettings, setHomepageSettings] =
    useState<HomepageSettings | null>(null);
  const [isLoadingHomepage, setIsLoadingHomepage] = useState<boolean>(true);
  const [homepageError, setHomepageError] = useState<string | null>(null);
  const [fashionNews, setFashionNews] = useState<BlogNewsCard[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState<boolean>(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [storeStats, setStoreStats] = useState<{
    productCount: number;
    averageRating: number;
    reviewCount: number;
  } | null>(null);
  const [, setTrendingKeywords] = useState<string[]>(
    fashionHomeMockData.icondenimStyle.trendingKeywords,
  );
  const policyIcons = [FiTruck, FiRefreshCw, FiCreditCard, FiPhoneCall];
  /**
   * Định dạng ngày kết thúc coupon
   */
  const formatNewsDate = (date?: string) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("vi-VN");
  };
  /**
   * Định dạng giảm giá coupon
   */
  const formatCouponDiscount = (coupon: Coupon) => {
    if (coupon.type === "percent") {
      return `${coupon.value}%`;
    }
    return `${coupon.value.toLocaleString("vi-VN")}₫`;
  };
  /**
   * Định dạng ngày kết thúc coupon
   */
  const formatCouponEnd = (iso: string) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("vi-VN");
  };

  /**
   * Tải dữ liệu trang chủ
   */
  useEffect(() => {
    let cancelled = false;
    const loadHomepage = async (opts?: { showLoading?: boolean }) => {
      const showLoading = opts?.showLoading !== false;
      try {
        if (showLoading) setIsLoadingHomepage(true);
        setHomepageError(null);
        const data = await homepageSettingsApi.getPublic();
        if (!cancelled) setHomepageSettings(data);
      } catch {
        if (!cancelled) {
          setHomepageError("Không tải được banner trang chủ");
          setHomepageSettings(null);
        }
      } finally {
        if (!cancelled && showLoading) setIsLoadingHomepage(false);
      }
    };
    void loadHomepage({ showLoading: true });
    const onVisibility = () => {
      if (document.visibilityState === "visible" && !cancelled) {
        void loadHomepage({ showLoading: false });
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  /**
   * Tải dữ liệu tin thời trang
   */
  useEffect(() => {
    let cancelled = false;
    const loadFashionNews = async () => {
      try {
        setIsLoadingNews(true);
        setNewsError(null);
        const [news, keywords] = await Promise.all([
          blogPublicApi.getFashionNews(3),
          blogPublicApi.getTrendingKeywords().catch(() => []),
        ]);
        if (!cancelled) {
          setFashionNews(news);
          if (keywords.length) {
            setTrendingKeywords(keywords.map((k) => k.keyword));
          }
        }
      } catch {
        if (!cancelled) {
          setNewsError("Không tải được tin thời trang");
          setFashionNews([]);
        }
      } finally {
        if (!cancelled) setIsLoadingNews(false);
      }
    };
    void loadFashionNews();
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Tải dữ liệu ảnh banner
   */
  useEffect(() => {
    const hero = homepageSettings?.heroImageUrl?.trim();
    if (!hero) return undefined;
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = hero;
    link.setAttribute("fetchpriority", "high");
    document.head.appendChild(link);
    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, [homepageSettings?.heroImageUrl]);

  /**
   * Trích xuất danh sách sản phẩm
   */
  const extractProductList = (body: ProductListApiResponse): Product[] => {
    const raw = Array.isArray(body.products)
      ? body.products
      : Array.isArray(body.data)
        ? body.data
        : [];
    return normalizeListProducts(raw);
  };

  /**
   * Tải dữ liệu sản phẩm trang chủ
   */
  useEffect(() => {
    const fetchHomeProducts = async () => {
      try {
        setIsLoadingProducts(true);
        setIsLoadingCoupons(true);
        setProductsError(null);

        const [newRes, bestRes, featuredRes, couponsRes, statsRes] =
          await Promise.all([
            productPublicService.getProducts({ limit: 10, sort: "newest" }),
            productPublicService.getProducts({ limit: 10, sort: "rating" }),
            productPublicService.getProducts({ limit: 6, sort: "newest" }),
            publicCouponService
              .getPublicCoupons({ page: 1, limit: 6 })
              .catch(() => ({
                data: {
                  success: false as const,
                  message: "",
                  data: [] as Coupon[],
                },
              })),
            productPublicService.getStoreStats().catch(() => null),
          ]);

        const newData = newRes.data as ProductListApiResponse;
        const bestData = bestRes.data as ProductListApiResponse;
        const featuredData = featuredRes.data as ProductListApiResponse;

        setNewArrivals(extractProductList(newData));
        setBestSellers(extractProductList(bestData));
        setFeaturedProducts(extractProductList(featuredData));

        if (statsRes?.data?.success && statsRes.data.data) {
          setStoreStats(statsRes.data.data);
        } else {
          setStoreStats(null);
        }

        if (couponsRes.data.success && Array.isArray(couponsRes.data.data)) {
          setFeaturedCoupons(couponsRes.data.data as Coupon[]);
        } else {
          setFeaturedCoupons([]);
        }
      } catch (error) {
        setProductsError("Không thể tải sản phẩm trang chủ");
        setNewArrivals([]);
        setBestSellers([]);
        setFeaturedProducts([]);
        setFeaturedCoupons([]);
      } finally {
        setIsLoadingProducts(false);
        setIsLoadingCoupons(false);
      }
    };

    fetchHomeProducts();
  }, []);

  /**
   * Hiển thị grid sản phẩm
   */
  const renderProductGrid = (products: Product[]) => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onClick={() => navigate(`/product/${product.slug || product.id}`)}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="container mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.16)] bg-stone-200">
          {isLoadingHomepage ? (
            <div className="h-[500px] md:h-[560px] flex items-center justify-center text-stone-600 text-sm">
              Đang tải banner...
            </div>
          ) : homepageError ? (
            <div className="h-[320px] md:h-[560px] flex items-center justify-center text-red-600 px-6 text-center text-sm">
              {homepageError}
            </div>
          ) : (
            <>
              <OptimizedBannerImg
                src={homepageSettings?.heroImageUrl}
                alt={homepageSettings?.heroTitle?.trim() || "Banner trang chủ"}
                className="w-full h-[500px] md:h-[560px] object-cover"
                loading="eager"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
              <div className="absolute top-5 left-5 md:top-7 md:left-7 rounded-full border border-white/40 bg-black/45 px-3 py-1.5 text-white text-xs uppercase tracking-[0.16em]">
                New Season 2026
              </div>
              <div className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8 text-white">
                <h2 className="text-3xl md:text-5xl font-semibold leading-tight tracking-tight">
                  {homepageSettings?.heroTitle?.trim() ||
                    fashionHomeMockData.brandName}
                </h2>
                {homepageSettings?.heroSubtitle?.trim() ? (
                  <p className="mt-3 md:mt-4 text-sm md:text-base text-white/90 max-w-xl">
                    {homepageSettings.heroSubtitle}
                  </p>
                ) : null}
                <Link
                  to={homepageSettings?.heroButtonLink?.trim() || "/products"}
                  className="inline-flex items-center mt-6 px-5 py-2.5 bg-white text-stone-900 rounded-full font-semibold transition-colors duration-200 hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900"
                >
                  {homepageSettings?.heroButtonText?.trim() || "Khám phá ngay"}{" "}
                  <FiArrowRight className="ml-2" />
                </Link>
                {(storeStats?.productCount ?? 0) > 0 ||
                (storeStats?.reviewCount ?? 0) > 0 ? (
                  <div className="mt-5 md:mt-6 flex flex-wrap items-center gap-2.5 md:gap-3 text-xs md:text-sm">
                    {(storeStats?.productCount ?? 0) > 0 ? (
                      <div className="rounded-full border border-white/30 bg-black/25 px-3 py-1.5">
                        <span className="font-semibold">
                          {storeStats!.productCount.toLocaleString("vi-VN")}
                        </span>{" "}
                        sản phẩm
                      </div>
                    ) : null}
                    {(storeStats?.reviewCount ?? 0) > 0 &&
                    (storeStats?.averageRating ?? 0) > 0 ? (
                      <div className="rounded-full border border-white/30 bg-black/25 px-3 py-1.5">
                        <span className="font-semibold">
                          {storeStats!.averageRating.toFixed(1)}/5
                        </span>{" "}
                        đánh giá khách hàng ({storeStats!.reviewCount})
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>
        <div className="relative overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.14)] bg-stone-200">
          {isLoadingHomepage ? (
            <div className="h-[500px] md:h-[560px]" />
          ) : homepageError ? null : (
            <>
              <OptimizedBannerImg
                src={homepageSettings?.sideImageUrl}
                alt={homepageSettings?.sideTitle?.trim() || "Banner phụ"}
                className="w-full h-[500px] md:h-[560px] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                {homepageSettings?.sideTitle?.trim() ? (
                  <h3 className="text-2xl md:text-3xl font-semibold leading-tight">
                    {homepageSettings.sideTitle}
                  </h3>
                ) : null}
                {homepageSettings?.sideSubtitle?.trim() ? (
                  <p className="mt-2 text-sm text-white/90">
                    {homepageSettings.sideSubtitle}
                  </p>
                ) : null}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-2 md:py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {fashionHomeMockData.icondenimStyle.policies.map((policy, idx) => {
          const Icon = policyIcons[idx];
          return (
            <div
              key={policy.title}
              className="bg-white border border-stone-200 rounded-xl px-4 py-4 min-h-[84px] flex items-start gap-3 shadow-sm transition-colors duration-200 hover:border-stone-400"
            >
              <div className="w-8 h-8 rounded-full border border-amber-300/70 bg-amber-50 flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="text-[13px] text-amber-700" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-[13px] text-stone-900 leading-tight">
                  {policy.title}
                </h4>
                <p className="text-[12px] text-stone-600 mt-1 leading-tight">
                  {policy.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="container mx-auto px-4 md:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
              New In
            </p>
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-stone-700 mt-2 md:text-2xl">
              Hàng mới
            </h2>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-sm font-semibold text-stone-700 inline-flex items-center gap-1 transition-colors duration-200 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded-full px-3 py-1.5"
          >
            Xem tất cả <FiChevronRight />
          </Link>
        </div>
        {isLoadingProducts ? (
          <div className="text-center py-8 text-stone-500">
            Đang tải sản phẩm...
          </div>
        ) : productsError ? (
          <div className="text-center py-8 text-red-500">{productsError}</div>
        ) : (
          renderProductGrid(newArrivals)
        )}
      </section>

      <section className="container mx-auto px-4 md:px-6 py-8 md:py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
              Best Picks
            </p>
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-stone-700 mt-2 md:text-2xl">
              Bán chạy
            </h2>
          </div>
          <Link
            to="/products?sort=rating"
            className="text-sm font-semibold text-stone-700 inline-flex items-center gap-1 transition-colors duration-200 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded-full px-3 py-1.5"
          >
            Xem tất cả <FiChevronRight />
          </Link>
        </div>
        {isLoadingProducts ? (
          <div className="text-center py-8 text-stone-500">
            Đang tải sản phẩm...
          </div>
        ) : productsError ? (
          <div className="text-center py-8 text-red-500">{productsError}</div>
        ) : (
          renderProductGrid(bestSellers)
        )}
      </section>

      <section className="container mx-auto px-4 md:px-6 py-10 md:py-12 border-t border-stone-200/80">
        <AiRecommendationsSection
          limit={8}
          // title="Gợi ý dành cho bạn"
          subtitle="Trợ lý AI chọn sản phẩm phù hợp với gu của bạn"
        />
      </section>

      <section className="bg-gradient-to-b from-stone-100/70 to-stone-50 py-12 md:py-14">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
                Curated
              </p>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-stone-700 mt-2 md:text-2xl">
                Bộ sưu tập nổi bật
              </h2>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm text-stone-600">
              <FiStar className="text-amber-600" />
              Tuyển chọn bởi stylist
            </div>
          </div>
          {isLoadingProducts ? (
            <div className="text-center py-8 text-stone-500">
              Đang tải sản phẩm...
            </div>
          ) : productsError ? (
            <div className="text-center py-8 text-red-500">{productsError}</div>
          ) : (
            renderProductGrid(featuredProducts)
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
              Special Offers
            </p>
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-stone-700 mt-2 md:text-2xl">
              Ưu đãi nổi bật
            </h2>
          </div>
          <Link
            to="/coupons"
            className="text-sm font-semibold text-stone-700 inline-flex items-center gap-1 transition-colors duration-200 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded-full px-3 py-1.5"
          >
            Xem tất cả <FiChevronRight />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoadingCoupons ? (
            <div className="col-span-full text-center py-8 text-stone-500">
              Đang tải ưu đãi...
            </div>
          ) : featuredCoupons.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-stone-300 bg-stone-50/80 px-6 py-10 text-center">
              <p className="text-stone-600 text-sm">
                Hiện chưa có mã giảm giá công khai. Xem trang mã để cập nhật
                sau.
              </p>
              <Link
                to="/coupons"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-800 hover:text-stone-950"
              >
                Đến trang mã giảm giá <FiArrowRight />
              </Link>
            </div>
          ) : (
            featuredCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="bg-white border border-stone-200 rounded-xl p-5 transition-colors duration-200 hover:border-amber-500"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                  <FiClock />
                  Ưu đãi giới hạn
                </div>
                {/* <p className="text-sm text-stone-600 mt-3 line-clamp-3">
                  {coupon.description}
                </p> */}
                <p className="text-xs text-stone-500 mt-2">
                  Hết hạn: {formatCouponEnd(coupon.endDate)}
                  {coupon.minOrderValue > 0
                    ? ` · Đơn tối thiểu ${coupon.minOrderValue.toLocaleString("vi-VN")}₫`
                    : ""}
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="font-mono font-semibold text-stone-900 truncate">
                    {coupon.code}
                  </span>
                  <span className="text-sm text-amber-700 font-semibold shrink-0">
                    {formatCouponDiscount(coupon)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/coupons")}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-800 hover:text-stone-950 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded-full px-2 py-1"
                >
                  Dùng mã ngay <FiArrowRight />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
                Editorial
              </p>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-stone-700 mt-2 md:text-2xl">
                Tin thời trang
              </h2>
            </div>
            <p className="hidden md:flex text-sm text-stone-600">
              Cập nhật xu hướng và cảm hứng phối đồ mỗi tuần.
            </p>
          </div>
          {isLoadingNews ? (
            <div className="text-center py-8 text-stone-500">
              Đang tải tin...
            </div>
          ) : newsError ? (
            <div className="text-center py-8 text-red-500">{newsError}</div>
          ) : fashionNews.length === 0 ? (
            <div className="text-center py-8 text-stone-500">
              Chưa có tin thời trang.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {fashionNews.map((item) => {
                const thumbnail =
                  item.coverImageUrl ||
                  "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=900&q=80";

                return (
                  <article
                    key={item.id}
                    className="bg-stone-50 border border-stone-200 rounded-xl overflow-hidden cursor-pointer transition-colors duration-200 hover:border-stone-400"
                    onClick={() => navigate(`/blog/${item.slug}`)}
                  >
                    <img
                      src={thumbnail}
                      alt={item.title}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-5">
                      <p className="text-xs text-stone-500">
                        {formatNewsDate(item.publishedAt)}
                        {/* {item.readTimeMinutes ? ` · ${item.readTimeMinutes} phút` : ""} */}
                      </p>
                      <h3 className="mt-2 font-semibold text-stone-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-stone-600 mt-2 line-clamp-3">
                        {item.excerpt}
                      </p>
                      <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-stone-800">
                        Đọc thêm <FiArrowRight />
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-9">
        <h3 className="text-xs uppercase tracking-[0.15em] font-semibold text-stone-600 mb-3">
          Từ khóa nổi bật hôm nay
        </h3>
        {/* <div className="flex flex-wrap gap-2">
          {trendingKeywords.map((keyword) => (
            <span
              key={keyword}
              className="px-3 py-1.5 bg-white border border-stone-200 rounded-full text-sm text-stone-700 cursor-pointer transition-colors duration-200 hover:bg-stone-900 hover:text-white"
            >
              {keyword}
            </span>
          ))}
        </div> */}
      </section>
    </div>
  );
};

export default FashionLandingPage;
