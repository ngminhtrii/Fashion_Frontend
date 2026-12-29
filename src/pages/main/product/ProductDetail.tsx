import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router-dom";
import { cartApi } from "../../../repositories/cart.repository";
import { getCartItemCount, notifyCartUpdated } from "../../../utils/cartEvents";
import { extractCartFromApiResponse } from "../../../utils/normalize-cart-api";
import wishlistService, {
  wishlistItemsFromListResponse,
} from "../../../repositories/wishlist.repository";
import type { Product, ProductImage } from "../../../models/product.model";
import type { WishlistProduct } from "../../../models/wishlist.model";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import {
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiShoppingCart,
  FiInfo,
} from "react-icons/fi";
import ProductInfo from "./ProductInfo";
import ProductComments from "./ProductComments";
import ProductQuestions from "./ProductQuestions";
import ProductCard from "./ProductCard";
import ProductSetsOnProduct from "../product-set/ProductSetsOnProduct";
import ComparePickerModal from "./ComparePickerModal";
import toast from "react-hot-toast";
import { FaStar, FaRegStar } from "react-icons/fa";
import {
  getFilledStarCount,
  getProductRatingStats,
} from "../../../utils/product-rating.util";
import { useAiPageContext } from "../../../contexts/AiPageContext";

interface Color {
  id: string;
  name: string;
  code: string;
  type: "solid" | "gradient";
  colors?: string[];
}

interface Size {
  id: string;
  value: string;
  description?: string;
}

interface ApiError {
  response?: {
    status?: number;
    data?: {
      message?: string;
      error?: string;
    };
  };
}

interface VariantSize {
  sizeId: string;
  sizeValue?: string;
  quantity: number;
  description?: string;
}

interface Variant {
  id: string;
  sizes?: VariantSize[];
  price?: number;
  priceFinal?: number;
  percentDiscount?: number;
}

interface ProductAttributes {
  colors?: Color[];
  sizes?: Size[];
  priceRange?: {
    min: number;
    max: number;
  };
  inventoryMatrix?: {
    summary?: {
      total: number;
    };
  };
}

interface ProductDetailProps {
  product: Product;
  attributes?: ProductAttributes;
  variants?: Record<string, Variant>;
  images?: Record<string, ProductImage[]>;
  similarProducts?: Product[];
}

interface NormalizedVariant {
  id: string;
  colorId: string;
  colorName: string;
  colorCode?: string;
  colorType?: "solid" | "gradient";
  colorPalette?: string[];
  sizes: VariantSize[];
  price?: number;
  priceFinal?: number;
  percentDiscount?: number;
  images?: ProductImage[];
}

const parseColorType = (value: unknown): "solid" | "gradient" | undefined => {
  if (value === "solid" || value === "gradient") return value;
  if (value === "half") return "gradient";
  return undefined;
};

const toNumberOrUndefined = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  if (value && typeof value === "object") {
    const obj = value as { toString?: () => string; toNumber?: () => number };
    if (typeof obj.toNumber === "function") {
      try {
        const n = obj.toNumber();
        return Number.isFinite(n) ? n : undefined;
      } catch {
        // fall through to toString
      }
    }
    if (typeof obj.toString === "function") {
      const n = Number(obj.toString());
      return Number.isFinite(n) ? n : undefined;
    }
  }
  return undefined;
};

const computeFinalPrice = (
  price: number | undefined,
  percentDiscount: number | undefined,
): number | undefined => {
  if (typeof price !== "number") return undefined;
  const pct =
    typeof percentDiscount === "number" && percentDiscount > 0
      ? Math.min(percentDiscount, 100)
      : 0;
  return Math.round(price * (1 - pct / 100));
};

const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  attributes,
  variants,
  images,
  similarProducts,
}) => {
  const getId = (value: { id?: string } | null | undefined) => value?.id ?? "";

  const { isAuthenticated } = useAuth();
  const { setChatPageContext } = useAiPageContext();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [compareOpen, setCompareOpen] = useState(false);

  const [activeTab, setActiveTab] = useState("details");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null);
  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [wishlistItemId, setWishlistItemId] = useState<string | null>(null);
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [loadingBuyNow, setLoadingBuyNow] = useState(false);
  const [showSizeRequiredMessage, setShowSizeRequiredMessage] = useState(false);
  const [displayedImages, setDisplayedImages] = useState<ProductImage[]>([]);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);

  useEffect(() => {
    if (searchParams.get("compare") !== "1") return;
    setCompareOpen(true);
    const next = new URLSearchParams(searchParams);
    next.delete("compare");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const [isLiked, setIsLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  const [availableStock, setAvailableStock] = useState(0);
  const [selectedSizeInfo, setSelectedSizeInfo] = useState<VariantSize | null>(
    null,
  );

  useEffect(() => {
    if (!product?.id) {
      setChatPageContext(null);
      return;
    }
    setChatPageContext({
      productId: product.id,
      productName: product.name,
      selectedSizeId: selectedSizeId ?? undefined,
      selectedSizeLabel: selectedSizeInfo?.sizeValue
        ? String(selectedSizeInfo.sizeValue)
        : undefined,
    });
    return () => setChatPageContext(null);
  }, [
    product?.id,
    product?.name,
    selectedSizeId,
    selectedSizeInfo,
    setChatPageContext,
  ]);

  const { averageRating, reviewCount, hasRatingData } = useMemo(
    () => getProductRatingStats(product),
    [product],
  );
  const filledStars = getFilledStarCount(averageRating);

  useEffect(() => {
    setLoadingRelated(true);
    setRelatedProducts([]);
    setLoadingRelated(false);
  }, [product?.id]);

  const normalizedVariants = useMemo<NormalizedVariant[]>(() => {
    const variantFromRecord: NormalizedVariant[] = Object.entries(
      variants || {},
    ).map(([key, variant]) => {
      const colorId = key.includes("-") ? key.split("-").pop() || key : key;
      const colorMeta = attributes?.colors?.find((c) => c.id === colorId);
      const basePrice = toNumberOrUndefined(variant.price);
      const percentDiscount = toNumberOrUndefined(variant.percentDiscount);
      const finalPrice =
        toNumberOrUndefined(variant.priceFinal) ??
        computeFinalPrice(basePrice, percentDiscount);
      return {
        id: variant.id,
        colorId,
        colorName: colorMeta?.name || "Màu sắc",
        colorCode: colorMeta?.code,
        colorType: parseColorType(colorMeta?.type),
        colorPalette: colorMeta?.colors,
        sizes: Array.isArray(variant.sizes) ? variant.sizes : [],
        price: basePrice,
        priceFinal: finalPrice,
        percentDiscount,
        images: images?.[key] || images?.[colorId] || [],
      };
    });

    const variantFromProduct: NormalizedVariant[] = (
      Array.isArray(product.variants) ? product.variants : []
    )
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === "object" && item !== null,
      )
      .filter((item) => !item.deletedAt && item.isActive !== false)
      .map((item) => {
        const colorRaw =
          typeof item.color === "object" && item.color !== null
            ? (item.color as Record<string, unknown>)
            : null;
        const colorId =
          (typeof colorRaw?.id === "string" && colorRaw.id) ||
          (typeof colorRaw?.color_id === "string" && colorRaw.color_id) ||
          "";

        const rawSizes = Array.isArray(item.sizes) ? item.sizes : [];
        const sizes: VariantSize[] = rawSizes
          .filter(
            (s): s is Record<string, unknown> =>
              typeof s === "object" && s !== null,
          )
          .map((s) => {
            const sizeObj =
              typeof s.size === "object" && s.size !== null
                ? (s.size as Record<string, unknown>)
                : null;
            const sizeId =
              (typeof s.sizeId === "string" && s.sizeId) ||
              (typeof sizeObj?.id === "string" && sizeObj.id) ||
              (typeof sizeObj?.size_id === "string" && sizeObj.size_id) ||
              "";
            const sizeValue =
              s.sizeValue ??
              sizeObj?.value ??
              (typeof s.size === "string" ? s.size : "");
            return {
              sizeId,
              sizeValue: String(sizeValue),
              quantity:
                typeof s.quantity === "number"
                  ? s.quantity
                  : Number(s.quantity || 0),
              description:
                (typeof s.description === "string" && s.description) ||
                (typeof sizeObj?.description === "string"
                  ? sizeObj.description
                  : undefined),
            };
          })
          .filter((s) => Boolean(s.sizeId));

        const variantImagesRaw = Array.isArray(item.images) ? item.images : [];
        const mappedImages: ProductImage[] = variantImagesRaw
          .filter(
            (img): img is Record<string, unknown> =>
              typeof img === "object" && img !== null,
          )
          .map((img) => ({
            url: String(img.url || ""),
            publicId: String(
              (img.publicId as string | undefined) ||
                (img.public_id as string | undefined) ||
                "",
            ),
            isMain: Boolean(img.isMain ?? img.is_main),
            displayOrder:
              typeof img.displayOrder === "number"
                ? img.displayOrder
                : typeof img.display_order === "number"
                  ? img.display_order
                  : 0,
          }))
          .filter((img) => Boolean(img.url));

        const basePrice = toNumberOrUndefined(item.price);
        const percentDiscount =
          toNumberOrUndefined(item.percentDiscount) ??
          toNumberOrUndefined(item.percent_discount);
        const finalPriceFromApi =
          toNumberOrUndefined(item.priceFinal) ??
          toNumberOrUndefined(item.price_final);
        const finalPrice =
          finalPriceFromApi ?? computeFinalPrice(basePrice, percentDiscount);

        return {
          id: String(item.id || item.variant_id || ""),
          colorId,
          colorName:
            (typeof colorRaw?.name === "string" && colorRaw.name) || "Màu sắc",
          colorCode:
            (typeof colorRaw?.code === "string" && colorRaw.code) || undefined,
          colorType: parseColorType(colorRaw?.type),
          colorPalette: Array.isArray(colorRaw?.colors)
            ? (colorRaw?.colors as string[])
            : undefined,
          sizes,
          price: basePrice,
          priceFinal: finalPrice,
          percentDiscount,
          images: mappedImages,
        };
      })
      .filter((v) => Boolean(v.id) && Boolean(v.colorId));

    const merged = [...variantFromProduct, ...variantFromRecord];
    const dedup = new Map<string, NormalizedVariant>();
    merged.forEach((item) => {
      if (!dedup.has(item.id)) dedup.set(item.id, item);
    });

    return Array.from(dedup.values());
  }, [attributes?.colors, images, product.variants, variants]);

  const variantByColor = useMemo(() => {
    const map = new Map<string, NormalizedVariant>();
    normalizedVariants.forEach((v) => {
      if (!map.has(v.colorId)) map.set(v.colorId, v);
    });
    return map;
  }, [normalizedVariants]);

  useEffect(() => {
    const selectedVariant = selectedColorId
      ? variantByColor.get(selectedColorId)
      : null;
    if (selectedVariant?.images?.length) {
      setDisplayedImages(selectedVariant.images);
      setCurrentImageIndex(0);
      return;
    }
    if (product?.images?.length) {
      setDisplayedImages(product.images);
      setCurrentImageIndex(0);
      return;
    }
    setDisplayedImages([]);
  }, [product?.images, selectedColorId, variantByColor]);

  useEffect(() => {
    const fetchStockInfo = () => {
      if (!selectedColorId) {
        setAvailableStock(0);
        setSelectedSizeInfo(null);
        return;
      }

      const variant = variantByColor.get(selectedColorId);

      if (variant && variant.sizes) {
        if (selectedSizeId) {
          const sizeInfo = variant.sizes.find(
            (size) => size.sizeId === selectedSizeId,
          );
          setAvailableStock(sizeInfo?.quantity || 0);
          setSelectedSizeInfo(sizeInfo || null);
        }
      }
    };

    fetchStockInfo();
  }, [selectedColorId, selectedSizeId, variantByColor]);

  useEffect(() => {
    const stillVisible = normalizedVariants.some(
      (variant) => variant.colorId === selectedColorId,
    );
    if (normalizedVariants.length > 0 && (!selectedColorId || !stillVisible)) {
      setSelectedColorId(normalizedVariants[0].colorId);
    }
  }, [normalizedVariants, selectedColorId]);

  useEffect(() => {
    setSelectedQuantity(1);
    setQuantityInput("1");
  }, [selectedSizeId, selectedColorId]);

  useEffect(() => {
    if (selectedSizeId) setShowSizeRequiredMessage(false);
  }, [selectedSizeId]);

  const [quantityInput, setQuantityInput] = useState("1");

  const handleQuantityChange = (value: string) => {
    const sanitizedValue = value.replace(/[^0-9]/g, "").slice(0, 2);
    setQuantityInput(sanitizedValue);

    const numValue = parseInt(sanitizedValue);
    if (!isNaN(numValue) && numValue > 0) {
      const limitedValue = Math.min(numValue, availableStock);
      setSelectedQuantity(limitedValue);

      if (limitedValue < numValue) {
        setQuantityInput(limitedValue.toString());
        toast.error(`Số lượng tối đa có thể chọn là ${availableStock}`);
      }
    }
  };

  const handleQuantityBlur = () => {
    const numValue = parseInt(quantityInput);
    if (isNaN(numValue) || numValue < 1) {
      setQuantityInput("1");
      setSelectedQuantity(1);
    }
  };

  const getVariantId = useCallback(() => {
    if (!selectedColorId) return null;
    return variantByColor.get(selectedColorId)?.id || null;
  }, [selectedColorId, variantByColor]);

  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (isAuthenticated && product && product.id && selectedColorId) {
        const variantId = getVariantId();
        if (!variantId) return;

        try {
          const wishlistResponse = await wishlistService.getWishlist();
          if (wishlistResponse.data && wishlistResponse.data.success) {
            const items = wishlistItemsFromListResponse(wishlistResponse.data);
            const foundItem = items.find((item: WishlistProduct) => {
              const productIdMatches = getId(item.product) === product.id;
              const variantIdMatches =
                !!item.variant && getId(item.variant) === variantId;
              return productIdMatches && variantIdMatches;
            });

            setIsLiked(!!foundItem);
            setWishlistItemId(foundItem ? getId(foundItem) : null);
          }
        } catch {
          // Ignore stale wishlist state failures.
        }
      }
    };

    checkWishlistStatus();
  }, [isAuthenticated, product, selectedColorId, getVariantId]);

  if (!product) {
    return (
      <div className="text-center text-gray-500 mt-10">
        Không tìm thấy sản phẩm.
      </div>
    );
  }

  const currentImage = displayedImages[currentImageIndex];

  const getCurrentVariant = () => {
    if (!selectedColorId) return null;
    return variantByColor.get(selectedColorId) || null;
  };
  const currentVariant = getCurrentVariant();
  const fallbackBasePrice =
    toNumberOrUndefined(product.price) ??
    toNumberOrUndefined(product.priceRange?.min) ??
    toNumberOrUndefined(product.variantSummary?.priceRange?.min) ??
    null;
  const variantBasePrice = toNumberOrUndefined(currentVariant?.price) ?? null;
  const variantFinalPrice =
    toNumberOrUndefined(currentVariant?.priceFinal) ?? null;
  const displayPrice =
    variantFinalPrice ?? variantBasePrice ?? fallbackBasePrice;
  const basePrice = variantBasePrice ?? fallbackBasePrice;
  const discountPercent =
    toNumberOrUndefined(currentVariant?.percentDiscount) ?? 0;
  const showDiscount =
    discountPercent > 0 &&
    typeof basePrice === "number" &&
    typeof displayPrice === "number" &&
    basePrice > displayPrice;
  const selectionReady = Boolean(selectedColorId && selectedSizeId);
  const hasPurchasableSize = normalizedVariants.some((variant) =>
    variant.sizes.some((size) => size.quantity > 0),
  );
  const canPurchase =
    selectionReady && availableStock >= selectedQuantity && availableStock > 0;
  const purchaseActionsBlocked = !hasPurchasableSize;

  const purchaseHint = !hasPurchasableSize ? (
    <span className="text-slate-600">Sản phẩm hiện đang hết hàng.</span>
  ) : showSizeRequiredMessage && !selectedSizeId ? (
    <span className="font-medium text-red-600">
      Vui lòng chọn kích thước sản phẩm
    </span>
  ) : canPurchase ? (
    <span className="text-slate-600">
      {`Sẵn sàng đặt hàng — còn ${availableStock} sản phẩm.`}
    </span>
  ) : selectedSizeId ? (
    <span className="text-slate-600">
      Sản phẩm đã chọn hiện đang hết hàng.
    </span>
  ) : null;

  const getSizeDetails = (sizeId: string): Size | null => {
    return (
      attributes?.sizes?.find((size) => {
        const normalizedSize = size as Size;
        return normalizedSize.id === sizeId;
      }) || null
    );
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng");
      navigate(
        `/login?returnUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

    if (!selectedSizeId) {
      setShowSizeRequiredMessage(true);
      return;
    }

    if (availableStock < selectedQuantity) {
      toast.error("Số lượng vượt quá tồn kho");
      return;
    }

    const variantId = getVariantId();
    if (!variantId) {
      toast.error("Không tìm thấy thông tin sản phẩm");
      return;
    }

    setLoadingAdd(true);
    try {
      const response = await cartApi.addToCart({
        variantId,
        sizeId: selectedSizeId,
        quantity: selectedQuantity,
      });

      if (response.data.success) {
        toast.success("Đã thêm sản phẩm vào giỏ hàng");
        setSelectedQuantity(1);
        notifyCartUpdated(
          getCartItemCount(extractCartFromApiResponse(response.data)),
        );
      }
    } catch (error: unknown) {
      const apiError = error as ApiError;
      if (apiError.response?.status === 401) {
        return;
      }
      /* toast từ axios interceptor */
    } finally {
      setLoadingAdd(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để mua hàng");
      navigate(
        `/login?returnUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

    if (!selectedSizeId) {
      setShowSizeRequiredMessage(true);
      return;
    }

    if (availableStock < selectedQuantity) {
      toast.error("Số lượng vượt quá tồn kho");
      return;
    }

    setLoadingBuyNow(true);
    try {
      const variantId = getVariantId();
      if (!variantId) {
        toast.error("Không tìm thấy thông tin sản phẩm");
        return;
      }

      const response = await cartApi.addToCart({
        variantId,
        sizeId: selectedSizeId,
        quantity: selectedQuantity,
      });

      if (response.data.success) {
        notifyCartUpdated(
          getCartItemCount(extractCartFromApiResponse(response.data)),
        );
        navigate("/cart?checkout=true");
        toast.success("Đã thêm sản phẩm vào giỏ hàng, chuyển đến thanh toán");
      }
    } catch (error: unknown) {
      const apiError = error as ApiError;
      if (apiError.response?.status === 401) {
        toast.error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
      }
      /* lỗi khác: toast từ axios interceptor */
    } finally {
      setLoadingBuyNow(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để sử dụng tính năng này");
      const currentPath = window.location.pathname + window.location.search;
      navigate(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    const variantId = getVariantId();
    if (!variantId) {
      toast.error("Vui lòng chọn màu sắc");
      return;
    }

    setLikeLoading(true);
    try {
      if (isLiked && wishlistItemId) {
        const response =
          await wishlistService.removeFromWishlist(wishlistItemId);
        if (response.data && response.data.success) {
          setIsLiked(false);
          setWishlistItemId(null);
          toast.success("Đã xóa khỏi danh sách yêu thích");
        }
      } else {
        const productId = product.id;
        const response = await wishlistService.addToWishlist(
          productId,
          variantId,
        );

        if (response.data && response.data.success) {
          if (response.data.isExisting) {
            toast.success(
              response.data.message ||
                "Sản phẩm đã có trong danh sách yêu thích",
            );
          } else {
            toast.success(
              response.data.message || "Đã thêm vào danh sách yêu thích",
            );
          }

          try {
            const wishlistRes = await wishlistService.getWishlist();
            const wishlistItems = wishlistItemsFromListResponse(
              wishlistRes.data,
            );

            const newItem = wishlistItems.find(
              (item: WishlistProduct) =>
                getId(item.product) === product.id &&
                getId(item.variant) === variantId,
            );

            if (newItem) {
              setWishlistItemId(getId(newItem));
            }
          } catch {
            // Ignore prefetch failures while loading the remaining product data.
          }

          setIsLiked(true);
        }
      }
    } catch (error: unknown) {
      const apiError = error as ApiError;
      const errorMessage =
        apiError.response?.data?.message || "Có lỗi xảy ra khi xử lý yêu thích";
      toast.error(errorMessage);
    } finally {
      setLikeLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 overscroll-y-contain">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          {/* Main image */}
          <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
            <img
              src={currentImage?.url || "/placeholder.jpg"}
              alt={product.name}
              className="w-full h-full object-contain object-center"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                target.src = "/placeholder.jpg";
              }}
            />
          </div>

          {/* Thumbnail images */}
          {displayedImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {displayedImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`aspect-[3/4] overflow-hidden rounded-md border-2 ${
                    currentImageIndex === index
                      ? "border-blue-500"
                      : "border-gray-200"
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = "/placeholder.jpg";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Title and price */}
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  if (!product.category?.type || !product.slug) {
                    toast.error("Sản phẩm chưa có loại danh mục để so sánh");
                    return;
                  }
                  setCompareOpen(true);
                }}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                So sánh
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700">
                Thương hiệu: {product.brand?.name}
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700">
                Danh mục: {product.category?.name}
              </span>
              {/* <span className="rounded-full px-3 py-1 font-medium text-gray-700">
                Trạng thái:{" "}
                {product.stockStatus === "in_stock"
                  ? "Còn hàng"
                  : product.stockStatus === "low_stock"
                    ? "Sắp hết"
                    : "Hết hàng"}
              </span> */}
            </div>

            <div className="mt-3">
              {typeof displayPrice === "number" ? (
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-3xl font-bold text-red-600">
                    {displayPrice.toLocaleString("vi-VN")}đ
                  </span>
                  {showDiscount && (
                    <>
                      <span className="text-lg text-gray-500 line-through">
                        {basePrice?.toLocaleString("vi-VN")}đ
                      </span>
                      <span className="text-sm font-medium text-red-600 bg-red-100 px-2 py-1 rounded">
                        -{discountPercent}%
                      </span>
                    </>
                  )}
                </div>
              ) : (
                <span className="text-base text-gray-500 italic">
                  Vui lòng chọn biến thể để xem giá
                </span>
              )}
            </div>
          </div>

          {/* Rating and reviews */}
          {hasRatingData ? (
            <div className="flex items-center space-x-2 mt-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) =>
                  i <= filledStars ? (
                    <FaStar key={i} className="text-yellow-400 w-4 h-4" />
                  ) : (
                    <FaRegStar key={i} className="text-yellow-400 w-4 h-4" />
                  ),
                )}
              </div>
              <span className="text-sm text-gray-600">
                {Number(averageRating).toFixed(1)} ({reviewCount} đánh giá)
              </span>
            </div>
          ) : null}

          {/* Color selection */}
          {normalizedVariants.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mb-3">Màu sắc:</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(variantByColor.values()).map((colorVariant) => (
                  <button
                    key={colorVariant.id}
                    onClick={() => {
                      setSelectedColorId(colorVariant.colorId);
                      setSelectedSizeId(null);
                    }}
                    className={`flex items-center gap-2 px-3 py-2 border rounded-lg transition-colors ${
                      selectedColorId === colorVariant.colorId
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    {colorVariant.colorType === "solid" ? (
                      <div
                        className="w-4 h-4 rounded-full border"
                        style={{
                          backgroundColor: colorVariant.colorCode || "#d1d5db",
                        }}
                      />
                    ) : (
                      <div className="w-4 h-4 rounded-full border relative overflow-hidden">
                        <div
                          style={{
                            backgroundColor:
                              colorVariant.colorPalette?.[0] || "#fff",
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            left: 0,
                            top: 0,
                            clipPath: "inset(0 50% 0 0)",
                          }}
                        />
                        <div
                          style={{
                            backgroundColor:
                              colorVariant.colorPalette?.[1] || "#fff",
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            right: 0,
                            top: 0,
                            clipPath: "inset(0 0 0 50%)",
                          }}
                        />
                      </div>
                    )}
                    <span>{colorVariant.colorName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {normalizedVariants.length === 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {product.stockStatus === "out_of_stock"
                ? "Sản phẩm hiện đang hết hàng."
                : "Sản phẩm này chưa có biến thể màu/size hoặc dữ liệu biến thể chưa đúng định dạng."}
            </div>
          )}

          {/* Size selection với size description */}
          {selectedColorId && getCurrentVariant() && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium">Kích thước:</h3>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <FiInfo size={14} />
                  Hướng dẫn chọn size
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {getCurrentVariant()?.sizes?.map((sizeInfo) => {
                  const sizeDetails = getSizeDetails(sizeInfo.sizeId);
                  return (
                    <div key={sizeInfo.sizeId} className="relative group">
                      <button
                        onClick={() => setSelectedSizeId(sizeInfo.sizeId)}
                        disabled={sizeInfo.quantity === 0}
                        className={`px-4 py-2 border rounded-lg transition-colors ${
                          selectedSizeId === sizeInfo.sizeId
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : sizeInfo.quantity === 0
                              ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                              : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {sizeInfo.sizeValue}
                        {sizeInfo.quantity === 0 && (
                          <span className="block text-xs">Hết hàng</span>
                        )}
                      </button>

                      {/* Size description tooltip */}
                      {sizeDetails?.description && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                          {sizeDetails.description}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Selected size description */}
              {selectedSizeInfo &&
                getSizeDetails(selectedSizeInfo.sizeId)?.description && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FiInfo className="text-blue-600" size={16} />
                      <span className="text-sm font-medium text-blue-900">
                        Size {selectedSizeInfo.sizeValue}:
                      </span>
                    </div>
                    <p className="text-sm text-blue-800 mt-1">
                      {getSizeDetails(selectedSizeInfo.sizeId)?.description}
                    </p>
                  </div>
                )}

              {/* Size guide */}
              {showSizeGuide && (
                <div className="mt-4 p-4 border rounded-lg bg-gray-50">
                  <h4 className="font-medium mb-2">
                    Hướng dẫn chọn size quần áo
                  </h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• Đo vòng ngực, vòng eo và vòng mông chính xác</p>
                    <p>• So sánh số đo cơ thể với bảng size của sản phẩm</p>
                    <p>
                      • Nếu nằm giữa 2 size, ưu tiên size lớn hơn để thoải mái
                    </p>
                    <p>
                      • Với form ôm, nên chọn đúng size; form rộng có thể giảm 1
                      size
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity selection */}
          {selectedSizeId && availableStock > 0 && (
            <div>
              <h3 className="text-lg font-medium mb-3">Số lượng:</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const newQty = Math.max(1, selectedQuantity - 1);
                    setSelectedQuantity(newQty);
                    setQuantityInput(newQty.toString());
                  }}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <FiMinus />
                </button>

                <input
                  type="text"
                  inputMode="numeric"
                  value={quantityInput}
                  onFocus={(e) => e.currentTarget.select()}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                  onBlur={handleQuantityBlur}
                  className="px-4 py-2 border border-gray-300 rounded-lg w-[60px] text-center"
                />

                <button
                  onClick={() => {
                    const newQty = Math.min(
                      availableStock,
                      selectedQuantity + 1,
                    );
                    setSelectedQuantity(newQty);
                    setQuantityInput(newQty.toString());
                  }}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <FiPlus />
                </button>
                <span className="text-sm text-gray-500">
                  Còn {availableStock} sản phẩm
                </span>
              </div>
            </div>
          )}

          {/* Add to cart & buy now buttons */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            {purchaseHint ? (
              <p className="text-sm">{purchaseHint}</p>
            ) : null}
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={loadingAdd || purchaseActionsBlocked}
                className={`flex min-h-[3rem] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold shadow-md transition-all duration-200 sm:min-w-[12rem] ${
                  loadingAdd || purchaseActionsBlocked
                    ? "cursor-not-allowed bg-slate-200 text-slate-500 shadow-none"
                    : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg"
                }`}
              >
                {loadingAdd ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <FiShoppingCart size={22} />
                    <span>Thêm vào giỏ hàng</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={loadingBuyNow || purchaseActionsBlocked}
                className={`flex min-h-[3rem] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold shadow-md transition-all duration-200 sm:min-w-[12rem] ${
                  loadingBuyNow || purchaseActionsBlocked
                    ? "cursor-not-allowed bg-slate-200 text-slate-500 shadow-none"
                    : "bg-rose-600 text-white hover:bg-rose-700 hover:shadow-lg"
                }`}
              >
                {loadingBuyNow ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <FiShoppingBag size={22} />
                    <span>Mua ngay</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={likeLoading || !selectedColorId}
                className={`flex min-h-[3rem] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-5 py-3.5 font-semibold transition-colors duration-200 sm:w-auto ${
                  likeLoading || !selectedColorId
                    ? "border-gray-300 text-gray-400 cursor-not-allowed"
                    : isLiked
                      ? "border-red-500 text-red-500 bg-red-50 hover:bg-red-100"
                      : "border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                }`}
              >
                {likeLoading ? (
                  <div className="animate-spin h-5 w-5 border-2 border-gray-500 border-t-transparent rounded-full"></div>
                ) : isLiked ? (
                  <AiFillHeart size={20} className="text-red-500" />
                ) : (
                  <AiOutlineHeart size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-8 border-t pt-6">
            <div className="flex border-b">
              <button
                onClick={() => setActiveTab("details")}
                className={`px-4 py-2 font-medium ${
                  activeTab === "details"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Chi tiết sản phẩm
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`px-4 py-2 font-medium ${
                  activeTab === "reviews"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Đánh giá
              </button>
              <button
                onClick={() => setActiveTab("questions")}
                className={`px-4 py-2 font-medium ${
                  activeTab === "questions"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Hỏi đáp
              </button>
            </div>
            <div className="py-4">
              {activeTab === "details" && <ProductInfo product={product} />}
              {activeTab === "reviews" && (
                <ProductComments productId={product.id} />
              )}
              {activeTab === "questions" && (
                <ProductQuestions productId={product.id} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tạm ẩn gợi ý AI (AiRecommendationsSection) */}

      {product.id ? <ProductSetsOnProduct productId={product.id} /> : null}

      {/* Related Products Section */}
      {(relatedProducts.length > 0 ||
        (similarProducts && similarProducts.length > 0)) && (
        <div className="mt-16 border-t pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Sản phẩm liên quan
            </h2>
            <span className="text-sm text-gray-500">
              {loadingRelated
                ? "Đang tải..."
                : `${
                    relatedProducts.length || similarProducts?.length || 0
                  } sản phẩm được đề xuất`}
            </span>
          </div>

          {loadingRelated ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
                  <div className="p-3 md:p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {(relatedProducts.length > 0
                ? relatedProducts
                : similarProducts || []
              )
                .slice(0, 10)
                .map((relatedProduct, index) => (
                  <ProductCard
                    key={relatedProduct.id || `product-${index}`}
                    product={relatedProduct}
                    onClick={() =>
                      navigate(
                        `/product/${relatedProduct.slug || relatedProduct.id}`,
                      )
                    }
                  />
                ))}
            </div>
          )}
        </div>
      )}
      {compareOpen && product.slug && product.category?.type ? (
        <ComparePickerModal
          anchor={{
            slug: product.slug,
            name: product.name,
            imageUrl:
              product.mainImage ||
              product.images?.find((image) => image.isMain)?.url ||
              product.images?.[0]?.url,
            categoryType: product.category.type,
          }}
          onClose={() => setCompareOpen(false)}
        />
      ) : null}
    </div>
  );
};

export default ProductDetail;
