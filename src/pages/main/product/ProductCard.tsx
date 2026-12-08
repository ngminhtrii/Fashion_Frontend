import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Product } from "../../../models/product.model";
import { FaStar, FaRegStar } from "react-icons/fa";
import {
  getFilledStarCount,
  getProductRatingStats,
} from "../../../utils/product-rating.util";

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

/**
 * Chuyển đổi số thành số hữu hạn
 */
const toFiniteNumber = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

/**
 * Thẻ sản phẩm
 */
const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const hasMultipleImages =
    Array.isArray(product.images) && product.images.length > 1;

  useEffect(() => {
    if (!hasMultipleImages) return;

    const interval = setInterval(() => {
      if (Array.isArray(product.images) && product.images.length > 0) {
        setCurrentImageIndex((prev) => (prev + 1) % product.images!.length);
        setImageLoaded(false);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [product.images, hasMultipleImages]);

  /**
   * URL ảnh sản phẩm
   */
  const imageUrl =
    hasMultipleImages && Array.isArray(product.images)
      ? product.images[currentImageIndex]?.url || ""
      : product.mainImage ||
        (Array.isArray(product.images) && product.images.length > 0
          ? product.images[0]?.url
          : "/placeholder.jpg");

  /**
   * Hiển thị giá sản phẩm
   */
  const renderPrice = () => {
    const range = product.priceRange ?? product.variantSummary?.priceRange;
    const minRaw = range?.min ?? product.price;
    const maxRaw = range?.max ?? product.price ?? range?.min;
    const min = toFiniteNumber(minRaw) ?? 0;
    const max = toFiniteNumber(maxRaw) ?? min;
    const isSinglePrice =
      range != null ? Boolean(range.isSinglePrice) : min === max;
    const hasDiscount =
      product.hasDiscount ??
      product.variantSummary?.discount?.hasDiscount ??
      false;

    const formatPair = () =>
      isSinglePrice || min === max ? (
        <>{min.toLocaleString("vi-VN")}đ</>
      ) : (
        <>
          {min.toLocaleString("vi-VN")} – {max.toLocaleString("vi-VN")}đ
        </>
      );

    return (
      <div className="flex flex-col">
        {hasDiscount ? (
          <>
            <span className="text-red-600 font-bold text-base md:text-lg">
              {formatPair()}
            </span>
            {product.originalPrice != null && product.originalPrice > 0 && (
              <span className="text-gray-400 text-sm line-through">
                {product.originalPrice.toLocaleString("vi-VN")}đ
              </span>
            )}
          </>
        ) : (
          <span className="text-gray-900 font-bold text-base md:text-lg">
            {formatPair()}
          </span>
        )}
      </div>
    );
  };

  /**
   * Hiển thị đánh giá sản phẩm
   */
  const renderRating = () => {
    const { averageRating, reviewCount, hasRatingData } =
      getProductRatingStats(product);
    if (!hasRatingData) {
      return null;
    }

    const filledStars = getFilledStarCount(averageRating);
    const stars = [];

    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= filledStars ? (
          <FaStar key={i} className="text-yellow-400 w-4 h-4" />
        ) : (
          <FaRegStar key={i} className="text-yellow-400 w-4 h-4" />
        ),
      );
    }

    return (
      <div className="flex items-center mt-2 gap-1">
        <div className="flex">{stars}</div>
        <span className="text-xs text-muted-foreground ml-1">
          ({reviewCount})
        </span>
      </div>
    );
  };

  return (
    <div
      className="group cursor-pointer bg-card text-card-foreground border border-border rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden h-full flex flex-col transform hover:translate-y-[-4px]"
      onClick={onClick}
    >
      {/* Phần ảnh sản phẩm với hiệu ứng chuyển đổi mềm mại */}
      <div className="aspect-square w-full overflow-hidden bg-muted relative">
        <img
          src={imageUrl}
          alt={product.name}
          className={`w-full h-full object-contain object-center transition-all duration-700 ease-in-out hover:scale-105 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
          style={{
            transformOrigin: "center center",
          }}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = "/placeholder.jpg";
            setImageLoaded(true);
          }}
        />

        {/* Hiển thị các chỉ báo slide nếu có nhiều ảnh */}
        {hasMultipleImages && Array.isArray(product.images) && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 z-10">
            {product.images.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentImageIndex === idx
                    ? "w-3 bg-gray-800"
                    : "w-1.5 bg-gray-400"
                }`}
              />
            ))}
          </div>
        )}

        {(() => {
          const salePct =
            (typeof product.salePercentage === "number" &&
            product.salePercentage > 0
              ? product.salePercentage
              : 0) ||
            (typeof product.discountPercent === "number" &&
            product.discountPercent > 0
              ? product.discountPercent
              : 0) ||
            product.variantSummary?.discount?.maxPercent ||
            0;
          if (salePct <= 0) return null;
          return (
            <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2.5 py-1.5 rounded">
              -{salePct}%
            </div>
          );
        })()}

        {/* Stock status */}
        {product.stockStatus === "out_of_stock" && (
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white text-center py-1.5 text-sm font-medium">
            Hết hàng
          </div>
        )}
        {product.stockStatus === "low_stock" && (
          <div className="absolute bottom-0 left-0 right-0 bg-orange-500 bg-opacity-70 text-white text-center py-1.5 text-sm font-medium">
            Sắp hết hàng
          </div>
        )}
      </div>

      {/* Thông tin sản phẩm - cải thiện độ rõ ràng */}
      <div className="p-4 flex flex-col flex-1">
        {/* Thương hiệu */}
        {product.brand && (
          <span className="text-sm font-medium text-muted-foreground mb-1.5">
            {product.brand.name}
          </span>
        )}

        {/* Tên sản phẩm - Tăng kích thước và độ đậm */}
        <h3 className="text-base md:text-lg font-bold text-foreground mb-2 line-clamp-2 flex-grow leading-snug">
          {product.name}
        </h3>

        {/* Giá và đánh giá */}
        <div className="mt-auto pt-2">
          {renderPrice()}
          {renderRating()}
          {product.slug && product.category?.type ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/product/${product.slug}?compare=1`);
              }}
              className="mt-3 text-sm font-medium text-slate-700 underline-offset-2 hover:underline"
            >
              So sánh
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
