import React from "react";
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
} from "../../../services/ProductServiceV2";
import {
  fashionHomeMockData,
  fashionMockCoupons,
  fashionMockProducts,
} from "../../../mocks/fashionHomeMockData";

const FashionLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const policyIcons = [FiTruck, FiRefreshCw, FiCreditCard, FiPhoneCall];
  const heroImage = fashionHomeMockData.bannerImages[0];
  const sideImage = fashionHomeMockData.bannerImages[1];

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
      <section className="bg-black text-white text-xs">
        <div className="container mx-auto px-4 py-1.5 flex flex-wrap items-center justify-center gap-3 md:gap-6">
          {fashionHomeMockData.icondenimStyle.promoBar.map((item) => (
            <span key={item} className="font-medium">
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 relative overflow-hidden rounded-xl">
          <img src={heroImage.imageUrl} alt={heroImage.alt} className="w-full h-[420px] object-cover" />
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute bottom-6 left-6 text-white">
            <p className="text-sm uppercase tracking-wide">New collection</p>
            <h2 className="text-3xl font-bold mt-2">TechUrban Fashion 2026</h2>
            <Link to="/products" className="inline-flex items-center mt-4 px-4 py-2 bg-white text-black rounded-md font-medium">
              Xem ngay <FiChevronRight className="ml-1" />
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-xl">
          <img src={sideImage.imageUrl} alt={sideImage.alt} className="w-full h-[420px] object-cover" />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute bottom-6 left-6 text-white">
            <p className="text-sm">Mix & Match</p>
            <h3 className="text-2xl font-semibold">Style moi moi ngay</h3>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {fashionHomeMockData.icondenimStyle.policies.map((policy, idx) => {
          const Icon = policyIcons[idx];
          return (
            <div key={policy.title} className="border border-gray-200 rounded-lg p-4 bg-white">
              <Icon className="text-xl text-gray-800 mb-2" />
              <h4 className="font-semibold text-gray-900">{policy.title}</h4>
              <p className="text-sm text-gray-600 mt-1">{policy.description}</p>
            </div>
          );
        })}
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Hang moi</h2>
          <Link to="/products?sort=newest" className="text-sm font-medium text-gray-700 hover:text-black">
            Xem tat ca
          </Link>
        </div>
        {renderProductGrid(fashionMockProducts.newArrivals)}
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Ban chay nhat</h2>
          <Link to="/products?sort=popular" className="text-sm font-medium text-gray-700 hover:text-black">
            Xem tat ca
          </Link>
        </div>
        {renderProductGrid(fashionMockProducts.bestSellers)}
      </section>

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">Bo suu tap noi bat</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {fashionHomeMockData.icondenimStyle.collections.map((item) => (
              <div key={item.title} className="relative rounded-xl overflow-hidden">
                <img src={item.imageUrl} alt={item.title} className="w-full h-72 object-cover" />
                <div className="absolute inset-0 bg-black/30" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="text-sm mt-1">{item.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Uu dai noi bat</h2>
          <Link to="/coupons" className="text-sm font-medium text-gray-700 hover:text-black">
            Xem tat ca
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fashionMockCoupons.map((coupon) => (
            <div key={coupon._id} className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-500">{coupon.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono font-semibold text-gray-900">{coupon.code}</span>
                <span className="text-sm text-gray-600">
                  {coupon.type === "percent" ? `${coupon.value}%` : `${coupon.value.toLocaleString()}đ`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">Tin thoi trang</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {fashionHomeMockData.icondenimStyle.blogPosts.map((post) => (
              <article key={post.title} className="bg-white border border-gray-200 rounded-lg p-5">
                <p className="text-xs text-gray-500">{post.date}</p>
                <h3 className="mt-2 font-semibold text-gray-900 leading-snug">{post.title}</h3>
                <p className="text-sm text-gray-600 mt-2">{post.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Tu khoa noi bat hom nay</h3>
        <div className="flex flex-wrap gap-2">
          {fashionHomeMockData.icondenimStyle.trendingKeywords.map((keyword) => (
            <span key={keyword} className="px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700">
              {keyword}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};

export default FashionLandingPage;
