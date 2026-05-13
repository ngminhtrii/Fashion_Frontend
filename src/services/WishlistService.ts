import { axiosInstanceAuth } from "../utils/axiosIntance";

export interface WishlistProduct {
  id?: string;
  product: {
    _id: string;
    id?: string;
    slug?: string;
    rating?: number;
    numReviews?: number;
    name: string;
    images: { url: string }[];
    price?: number;
  };
  variant?: {
    _id: string;
    id?: string;
    price: number;
    priceFinal: number;
    percentDiscount: number;
  };
  addedAt: string;
}

export interface WishlistResponse {
  success: boolean;
  message?: string;
  wishlist: WishlistProduct[];
}

type WishlistApiItem = {
  id?: string;
  _id?: string;
  product?: {
    id?: string;
    _id?: string;
    slug?: string;
    name?: string;
    rating?: number;
    numReviews?: number;
    images?: Array<{ url?: string }>;
    price?: number;
  };
  variant?: {
    id?: string;
    _id?: string;
    price?: number;
    priceFinal?: number;
    percentDiscount?: number;
  } | null;
  addedAt?: string;
  added_at?: string;
};

const normalizeWishlistItem = (item: WishlistApiItem): WishlistProduct => {
  const wishlistId = item._id || item.id || "";
  const productId = item.product?._id || item.product?.id || "";
  const variantId = item.variant?._id || item.variant?.id || "";
  const variantPrice = item.variant?.price ?? 0;
  const variantPercentDiscount = item.variant?.percentDiscount ?? 0;
  const variantPriceFinal =
    item.variant?.priceFinal ??
    Math.round(variantPrice * (1 - variantPercentDiscount / 100));

  return {
    id: wishlistId,
    product: {
      _id: productId,
      id: productId,
      slug: item.product?.slug,
      rating: item.product?.rating,
      numReviews: item.product?.numReviews,
      name: item.product?.name || "",
      images: Array.isArray(item.product?.images)
        ? item.product.images.map((img) => ({ url: img?.url || "" }))
        : [],
      price: item.product?.price,
    },
    variant: item.variant
      ? {
          _id: variantId,
          id: variantId,
          price: variantPrice,
          priceFinal: variantPriceFinal,
          percentDiscount: variantPercentDiscount,
        }
      : undefined,
    addedAt: item.addedAt || item.added_at || "",
  };
};

const normalizeWishlistPayload = (payload: unknown): WishlistProduct[] => {
  if (!payload || typeof payload !== "object") return [];
  const container = payload as {
    wishlist?: WishlistApiItem[];
    data?: WishlistApiItem[];
  };

  const source = Array.isArray(container.wishlist)
    ? container.wishlist
    : Array.isArray(container.data)
      ? container.data
      : [];

  return source.map(normalizeWishlistItem);
};

const wishlistService = {
  // Lấy danh sách sản phẩm yêu thích
  getWishlist: () =>
    axiosInstanceAuth
      .get<{
        success: boolean;
        message?: string;
        wishlist?: WishlistApiItem[];
        data?: WishlistApiItem[];
      }>("/api/v1/users/wishlist")
      .then((response) => {
        const wishlist = normalizeWishlistPayload(response.data);
        return {
          ...response,
          data: {
            ...response.data,
            wishlist,
          },
        };
      }),

  // Thêm sản phẩm vào danh sách yêu thích
  addToWishlist: (productId: string, variantId: string) =>
    axiosInstanceAuth.post<{
      success: boolean;
      message: string;
      isExisting?: boolean;
    }>("/api/v1/users/wishlist", {
      productId,
      variantId,
    }),

  // Xóa sản phẩm khỏi danh sách yêu thích
  removeFromWishlist: (wishlistItemId: string) =>
    axiosInstanceAuth.delete<{ success: boolean; message: string }>(
      `/api/v1/users/wishlist/${wishlistItemId}`,
    ),
};

export default wishlistService;
