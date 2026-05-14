import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ProductCard from "./product/ProductCard";
import type { Product } from "../../models/product.model";
import type { ProductListApiResponse } from "../../models/response/product-list-api-response.model";
import { productPublicService } from "../../repositories/product.repository";

const SECTION_CONFIG: Record<
  string,
  { title: string; subtitle: string; keywords: string[]; bannerImage: string }
> = {
  new: {
    title: "HÀNG MỚI",
    subtitle: "NEW ARRIVALS",
    keywords: ["áo", "quần", "new", "form", "nam"],
    bannerImage:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1400&q=80",
  },
  best: {
    title: "HÀNG BÁN CHẠY",
    subtitle: "BEST SELLERS",
    keywords: ["jeans", "smart", "bán chạy", "best"],
    bannerImage:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1400&q=80",
  },
  "ao-thun": {
    title: "ÁO THUN NAM",
    subtitle: "T-SHIRTS",
    keywords: ["áo thun"],
    bannerImage:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=80",
  },
  "ao-polo": {
    title: "ÁO POLO",
    subtitle: "POLO SHIRTS",
    keywords: ["polo"],
    bannerImage:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1400&q=80",
  },
  "ao-somi": {
    title: "ÁO SƠ MI",
    subtitle: "SHIRTS",
    keywords: ["sơmi", "sơ mi"],
    bannerImage:
      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1400&q=80",
  },
  "ao-khoac": {
    title: "ÁO KHOÁC",
    subtitle: "JACKETS",
    keywords: ["khoác"],
    bannerImage:
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1400&q=80",
  },
  "quan-jeans": {
    title: "QUẦN JEANS",
    subtitle: "JEANS",
    keywords: ["jeans"],
    bannerImage:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1400&q=80",
  },
  "quan-short": {
    title: "QUẦN SHORT",
    subtitle: "SHORTS",
    keywords: ["short"],
    bannerImage:
      "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=1400&q=80",
  },
  "quan-kaki": {
    title: "QUẦN KAKI & CHINO",
    subtitle: "KHAKI & CHINO",
    keywords: ["kaki", "chino"],
    bannerImage:
      "https://images.unsplash.com/photo-1472417583565-62e7bdeda490?auto=format&fit=crop&w=1400&q=80",
  },
  "quan-tay": {
    title: "QUẦN TÂY",
    subtitle: "TROUSERS",
    keywords: ["quần tây", "tây"],
    bannerImage:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
  },
  "giay-dep": {
    title: "GIÀY & DÉP",
    subtitle: "SHOES & SANDALS",
    keywords: ["giày", "dép", "sneaker", "retro"],
    bannerImage:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1400&q=80",
  },
  "tui-vi": {
    title: "BALO, TÚI & VÍ",
    subtitle: "BAGS & WALLETS",
    keywords: ["balo", "túi", "ví", "đeo chéo"],
    bannerImage:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1400&q=80",
  },
  non: {
    title: "NÓN",
    subtitle: "CAPS & HATS",
    keywords: ["nón", "mũ", "cap"],
    bannerImage:
      "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=1400&q=80",
  },
  "that-lung": {
    title: "THẮT LƯNG",
    subtitle: "BELTS",
    keywords: ["thắt lưng", "belt", "da"],
    bannerImage:
      "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1400&q=80",
  },
};

const ProductListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const sectionKey = searchParams.get("section") || "new";
  const searchKeyword = (searchParams.get("name") || "").trim().toLowerCase();
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || "1");
  const limit = 12;

  const section = SECTION_CONFIG[sectionKey] || {
    title: "DANH MỤC SẢN PHẨM",
    subtitle: "MEN FASHION",
    keywords: ["áo", "quần", "nam"],
    bannerImage:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
  };
  const modernFontStack =
    "'Be Vietnam Pro', 'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";
  const breadcrumbTitle = section.title
    .toLocaleLowerCase("vi-VN")
    .split(" ")
    .filter(Boolean)
    .map(
      (word) => `${word.charAt(0).toLocaleUpperCase("vi-VN")}${word.slice(1)}`,
    )
    .join(" ");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await productPublicService.getProducts({
          limit: 200,
          isActive: true,
        });
        const payload = response.data as ProductListApiResponse;
        const productList = Array.isArray(payload.products)
          ? payload.products
          : Array.isArray(payload.data)
            ? payload.data
            : [];
        setProducts(productList);
      } catch (fetchError) {
        console.error("Failed to fetch products:", fetchError);
        setProducts([]);
        setError("Không thể tải danh sách sản phẩm");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const allProducts = [...products];

    let output = allProducts.filter((item) => {
      const content = `${item.name} ${item.description}`.toLowerCase();
      return section.keywords.some((key) =>
        content.includes(key.toLowerCase()),
      );
    });

    if (searchKeyword) {
      output = output.filter((item) =>
        `${item.name} ${item.description}`
          .toLowerCase()
          .includes(searchKeyword),
      );
    }

    if (sort === "price-asc") {
      output.sort(
        (a, b) => (a.priceRange?.min || 0) - (b.priceRange?.min || 0),
      );
    } else if (sort === "price-desc") {
      output.sort(
        (a, b) => (b.priceRange?.min || 0) - (a.priceRange?.min || 0),
      );
    } else if (sort === "rating") {
      output.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    }

    return output;
  }, [products, section.keywords, searchKeyword, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / limit));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * limit,
    currentPage * limit,
  );

  const updateParams = (next: Record<string, string>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([k, v]) => params.set(k, v));
    setSearchParams(params);
  };

  return (
    <div
      className="min-h-screen bg-white"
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

      <section className="container mx-auto px-4">
        <div className="relative rounded-2xl overflow-hidden bg-gray-100">
          <img
            src={section.bannerImage}
            alt={section.title}
            className="w-full h-[300px] md:h-[380px] object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/75 via-white/55 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-14">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-blue-900 leading-none">
              {section.title}
            </h1>
            <p className="text-xl md:text-3xl font-semibold text-blue-700 mt-3 tracking-[0.08em]">
              {section.subtitle}
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 md:py-12">
        <div className="flex items-center justify-between mb-7 md:mb-8 border-b border-gray-100 pb-4">
          <p className="text-gray-600 text-sm md:text-base">
            Hiển thị {visibleProducts.length} / {filteredProducts.length} sản
            phẩm
          </p>
          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value, page: "1" })}
            className="border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="newest">Mới nhất</option>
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
        ) : visibleProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Không có sản phẩm phù hợp
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-7">
            {visibleProducts.map((product: Product) => (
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
