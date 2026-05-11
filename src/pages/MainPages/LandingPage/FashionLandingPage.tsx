import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiChevronRight,
  FiTruck,
  FiRefreshCw,
  FiCreditCard,
  FiPhoneCall,
} from "react-icons/fi";
import ProductCard from "../../../components/ProductCard/ProductCard";
import {
  convertToProductCardProduct,
  Product,
  productPublicService,
} from "../../../services/ProductServiceV2";
import {
  fashionHomeMockData,
  fashionMockCoupons,
} from "../../../mocks/fashionHomeMockData";

const FashionLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const policyIcons = [FiTruck, FiRefreshCw, FiCreditCard, FiPhoneCall];
  const heroImage = fashionHomeMockData.bannerImages[0];
  const sideImage = fashionHomeMockData.bannerImages[1];
  const fashionNews = [...featuredProducts, ...newArrivals].slice(0, 3);

  const formatNewsDate = (date?: string) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("vi-VN");
  };

  useEffect(() => {
    const fetchHomeProducts = async () => {
      try {
        setIsLoadingProducts(true);
        setProductsError(null);

        const [newRes, bestRes, featuredRes] = await Promise.all([
          productPublicService.getNewArrivals({ limit: 10 }),
          productPublicService.getBestSellers({ limit: 10 }),
          productPublicService.getFeaturedProducts({ limit: 6 }),
        ]);

        const newProducts = Array.isArray(newRes.data.products)
          ? newRes.data.products
          : Array.isArray(newRes.data.data)
            ? newRes.data.data
            : [];
        const bestProducts = Array.isArray(bestRes.data.products)
          ? bestRes.data.products
          : Array.isArray(bestRes.data.data)
            ? bestRes.data.data
            : [];
        const featured = Array.isArray(featuredRes.data.products)
          ? featuredRes.data.products
          : Array.isArray(featuredRes.data.data)
            ? featuredRes.data.data
            : [];

        setNewArrivals(newProducts);
        setBestSellers(bestProducts);
        setFeaturedProducts(featured);
      } catch (error) {
        console.error("Failed to fetch home products:", error);
        setProductsError("Không thể tải sản phẩm trang chủ");
        setNewArrivals([]);
        setBestSellers([]);
        setFeaturedProducts([]);
      } finally {
        setIsLoadingProducts(false);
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
    <div className="min-h-screen bg-white">
      <section className="container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 relative overflow-hidden rounded-xl">
          <img
            src={heroImage.imageUrl}
            alt={heroImage.alt}
            className="w-full h-[420px] object-cover"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute bottom-6 left-6 text-white">
            <p className="text-sm uppercase tracking-wide">Bộ sưu tập mới</p>
            <h2 className="text-3xl font-bold mt-2">TechUrban Fashion 2026</h2>
            <Link
              to="/products"
              className="inline-flex items-center mt-4 px-4 py-2 bg-white text-black rounded-md font-medium"
            >
              Xem ngay <FiChevronRight className="ml-1" />
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-xl">
          <img
            src={sideImage.imageUrl}
            alt={sideImage.alt}
            className="w-full h-[420px] object-cover"
          />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute bottom-6 left-6 text-white">
            <p className="text-sm">Mix & Match</p>
            <h3 className="text-2xl font-semibold">Style mới mỗi ngày</h3>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {fashionHomeMockData.icondenimStyle.policies.map((policy, idx) => {
          const Icon = policyIcons[idx];
          return (
            <div
              key={policy.title}
              className="bg-[#fafafa] border border-gray-200 rounded-lg px-4 py-3 min-h-[72px] flex items-start gap-2.5"
            >
              <div className="w-6 h-6 rounded-full border border-gray-300 bg-white flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="text-[11px] text-gray-700" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-[13px] text-gray-900 leading-tight">
                  {policy.title}
                </h4>
                <p className="text-[12px] text-gray-600 mt-1 leading-tight">
                  {policy.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Hàng mới</h2>
          <Link
            to="/products?sort=newest"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Xem tất cả
          </Link>
        </div>
        {isLoadingProducts ? (
          <div className="text-center py-8 text-gray-500">Đang tải sản phẩm...</div>
        ) : productsError ? (
          <div className="text-center py-8 text-red-500">{productsError}</div>
        ) : (
          renderProductGrid(newArrivals)
        )}
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Bán chạy nhất</h2>
          <Link
            to="/products?sort=popular"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Xem tất cả
          </Link>
        </div>
        {isLoadingProducts ? (
          <div className="text-center py-8 text-gray-500">Đang tải sản phẩm...</div>
        ) : productsError ? (
          <div className="text-center py-8 text-red-500">{productsError}</div>
        ) : (
          renderProductGrid(bestSellers)
        )}
      </section>

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">Bộ sưu tập nổi bật</h2>
          {isLoadingProducts ? (
            <div className="text-center py-8 text-gray-500">Đang tải sản phẩm...</div>
          ) : productsError ? (
            <div className="text-center py-8 text-red-500">{productsError}</div>
          ) : (
            renderProductGrid(featuredProducts)
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Ưu đãi nổi bật</h2>
          <Link
            to="/coupons"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Xem tất cả
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fashionMockCoupons.map((coupon) => (
            <div
              key={coupon.coupon_id}
              className="bg-white border border-gray-200 rounded-lg p-4"
            >
              <p className="text-sm text-gray-500">{coupon.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono font-semibold text-gray-900">
                  {coupon.code}
                </span>
                <span className="text-sm text-gray-600">
                  {coupon.type === "percent"
                    ? `${coupon.value}%`
                    : `${coupon.value.toLocaleString()}đ`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">Tin thời trang</h2>
          {isLoadingProducts ? (
            <div className="text-center py-8 text-gray-500">Đang tải tin...</div>
          ) : productsError ? (
            <div className="text-center py-8 text-red-500">{productsError}</div>
          ) : fashionNews.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Chưa có tin thời trang</div>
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
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden cursor-pointer"
                    onClick={() => navigate(`/product/${item.slug || item._id}`)}
                  >
                    <img
                      src={thumbnail}
                      alt={item.name}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-5">
                      <p className="text-xs text-gray-500">
                        {formatNewsDate(item.createdAt)}
                      </p>
                      <h3 className="mt-2 font-semibold text-gray-900 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-2">{excerpt}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Từ khóa nổi bật hôm nay
        </h3>
        <div className="flex flex-wrap gap-2">
          {fashionHomeMockData.icondenimStyle.trendingKeywords.map(
            (keyword) => (
              <span
                key={keyword}
                className="px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700"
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
