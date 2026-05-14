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
import {
  convertToProductCardProduct,
  Product,
  ProductListApiResponse,
  productPublicService,
} from "../../../repositories/product.repository";
import { fashionHomeMockData } from "../../../mocks/fashionHomeMockData";
import { publicCouponService } from "../../../repositories/coupon.repository";
import {
  serverCouponToPublicCoupon,
  type ServerCouponRecord,
} from "../../../repositories/coupon-normalize.repository";

const FashionLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [featuredCoupons, setFeaturedCoupons] = useState<Coupon[]>([]);
  const [isLoadingCoupons, setIsLoadingCoupons] = useState<boolean>(true);

  const policyIcons = [FiTruck, FiRefreshCw, FiCreditCard, FiPhoneCall];
  const heroImage = fashionHomeMockData.bannerImages[0];
  const sideImage = fashionHomeMockData.bannerImages[1];
  const fashionNews = [...featuredProducts, ...newArrivals].slice(0, 3);

  const formatNewsDate = (date?: string) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("vi-VN");
  };

  const formatCouponDiscount = (coupon: Coupon) => {
    if (coupon.type === "percent") {
      return `${coupon.value}%`;
    }
    return `${coupon.value.toLocaleString("vi-VN")}₫`;
  };

  const formatCouponEnd = (iso: string) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("vi-VN");
  };

  useEffect(() => {
    const fetchHomeProducts = async () => {
      try {
        setIsLoadingProducts(true);
        setIsLoadingCoupons(true);
        setProductsError(null);

        const [newRes, bestRes, featuredRes, couponsRes] = await Promise.all([
          productPublicService.getProducts({ limit: 10, sort: "newest" }),
          productPublicService.getProducts({ limit: 10, sort: "rating" }),
          productPublicService.getProducts({ limit: 6, sort: "newest" }),
          publicCouponService
            .getPublicCoupons({ page: 1, limit: 6 })
            .catch(() => ({
              data: {
                success: false as const,
                message: "",
                data: [] as ServerCouponRecord[],
              },
            })),
        ]);

        const newData = newRes.data as ProductListApiResponse;
        const bestData = bestRes.data as ProductListApiResponse;
        const featuredData = featuredRes.data as ProductListApiResponse;
        const newProducts = Array.isArray(newData.products)
          ? newData.products
          : Array.isArray(newData.data)
            ? newData.data
            : [];
        const bestProducts = Array.isArray(bestData.products)
          ? bestData.products
          : Array.isArray(bestData.data)
            ? bestData.data
            : [];
        const featured = Array.isArray(featuredData.products)
          ? featuredData.products
          : Array.isArray(featuredData.data)
            ? featuredData.data
            : [];

        setNewArrivals(newProducts);
        setBestSellers(bestProducts);
        setFeaturedProducts(featured);

        if (couponsRes.data.success && Array.isArray(couponsRes.data.data)) {
          setFeaturedCoupons(
            couponsRes.data.data.map(serverCouponToPublicCoupon),
          );
        } else {
          setFeaturedCoupons([]);
        }
      } catch (error) {
        console.error("Failed to fetch home products:", error);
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

  const renderProductGrid = (products: Product[]) => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={convertToProductCardProduct(product)}
          onClick={() => navigate(`/product/${product.slug || product._id}`)}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <section className="container mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.16)]">
          <img
            src={heroImage.imageUrl}
            alt={heroImage.alt}
            className="w-full h-[500px] md:h-[560px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/15" />
          <div className="absolute top-5 left-5 md:top-7 md:left-7 rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-white text-xs uppercase tracking-[0.16em] backdrop-blur-sm">
            New Season 2026
          </div>
          <div className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8 text-white">
            <p className="text-xs md:text-sm uppercase tracking-[0.18em] text-white/90">
              Bộ sưu tập mới
            </p>
            <h2 className="mt-2 text-3xl md:text-5xl font-semibold leading-tight tracking-tight">
              TechUrban Fashion 2026
            </h2>
            <p className="mt-3 md:mt-4 text-sm md:text-base text-white/90 max-w-xl">
              Định hình phong cách đô thị hiện đại với phom dáng tinh gọn, chất
              liệu cao cấp và các điểm nhấn mang hơi thở runway.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center mt-6 px-5 py-2.5 bg-white text-stone-900 rounded-full font-semibold transition-colors duration-200 hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900"
            >
              Khám phá ngay <FiArrowRight className="ml-2" />
            </Link>
            <div className="mt-5 md:mt-6 flex flex-wrap items-center gap-2.5 md:gap-3 text-xs md:text-sm">
              <div className="rounded-full border border-white/30 bg-black/25 px-3 py-1.5">
                <span className="font-semibold">+2.000</span> sản phẩm
              </div>
              <div className="rounded-full border border-white/30 bg-black/25 px-3 py-1.5">
                <span className="font-semibold">4.9/5</span> đánh giá khách hàng
              </div>
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.14)]">
          <img
            src={sideImage.imageUrl}
            alt={sideImage.alt}
            className="w-full h-[500px] md:h-[560px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <p className="text-xs uppercase tracking-[0.16em] text-white/85">
              Mix & Match
            </p>
            <h3 className="mt-2 text-2xl md:text-3xl font-semibold leading-tight">
              Style mới mỗi ngày
            </h3>
            <p className="mt-2 text-sm text-white/90">
              Gợi ý outfit theo xu hướng và thời tiết trong tuần.
            </p>
          </div>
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
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mt-1">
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
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mt-1">
              Bán chạy
            </h2>
          </div>
          <Link
            to="/products?sort=popular"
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

      <section className="bg-gradient-to-b from-stone-100/70 to-stone-50 py-12 md:py-14">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-stone-500">
                Curated
              </p>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mt-1">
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
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mt-1">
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
                <p className="text-sm text-stone-600 mt-3 line-clamp-3">
                  {coupon.description}
                </p>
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
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mt-1">
                Tin thời trang
              </h2>
            </div>
            <p className="hidden md:flex text-sm text-stone-600">
              Cập nhật xu hướng và cảm hứng phối đồ mỗi tuần.
            </p>
          </div>
          {isLoadingProducts ? (
            <div className="text-center py-8 text-stone-500">
              Đang tải tin...
            </div>
          ) : productsError ? (
            <div className="text-center py-8 text-red-500">{productsError}</div>
          ) : fashionNews.length === 0 ? (
            <div className="text-center py-8 text-stone-500">
              Chưa có tin thời trang
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {fashionNews.map((item) => {
                const thumbnail =
                  item.images?.find((img) => img.isMain)?.url ||
                  item.images?.[0]?.url ||
                  item.mainImage ||
                  "https://via.placeholder.com/800x450?text=Fashion";
                const excerpt =
                  item.description?.trim().slice(0, 120) ||
                  "Khám phá thêm xu hướng thời trang mới nhất từ bộ sưu tập của chúng tôi.";

                return (
                  <article
                    key={item._id}
                    className="bg-stone-50 border border-stone-200 rounded-xl overflow-hidden cursor-pointer transition-colors duration-200 hover:border-stone-400"
                    onClick={() =>
                      navigate(`/product/${item.slug || item._id}`)
                    }
                  >
                    <img
                      src={thumbnail}
                      alt={item.name}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-5">
                      <p className="text-xs text-stone-500">
                        {formatNewsDate(item.createdAt)}
                      </p>
                      <h3 className="mt-2 font-semibold text-stone-900 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-sm text-stone-600 mt-2">{excerpt}</p>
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
        <div className="flex flex-wrap gap-2">
          {fashionHomeMockData.icondenimStyle.trendingKeywords.map(
            (keyword) => (
              <span
                key={keyword}
                className="px-3 py-1.5 bg-white border border-stone-200 rounded-full text-sm text-stone-700 cursor-pointer transition-colors duration-200 hover:bg-stone-900 hover:text-white"
              >
                {keyword}
              </span>
            ),
          )}
        </div>
      </section>
    </div>
  );
};

export default FashionLandingPage;
