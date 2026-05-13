import { axiosInstanceAuth } from "../utils/axiosIntance";
import type { Cart, CartItem } from "../model/cart.model";

export type { Cart, CartItem };

export interface AddToCartRequest {
  variantId: string;
  sizeId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface PreviewOrderRequest {
  couponCode?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  cart?: Cart;
  preview?: any;
  updatedItem?: {
    quantity: number;
    // Các trường khác của cart item
  };
  productInfo?: {
    exceededInventory?: boolean;
    availableQuantity?: number;
    variant?: string;
    size?: string;
    requestedQuantity?: number;
    adjustedQuantity?: number;
  };
}

const toNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeCart = (raw: any): Cart | null => {
  if (!raw || typeof raw !== "object") return null;

  const rawItems = Array.isArray(raw.cartItems)
    ? raw.cartItems
    : Array.isArray(raw.items)
      ? raw.items
      : Array.isArray(raw.cart_items)
        ? raw.cart_items
        : [];

  const cartItems: CartItem[] = rawItems.map((item: any) => ({
    id: item?._id || item?.id || item?.cartItemId || item?.cart_item_id || "",
    variant: {
      id:
        item?.variant?._id ||
        item?.variant?.id ||
        item?.variantId ||
        item?.variant_id ||
        "",
      color: {
        name: item?.variant?.color?.name || "",
        code: item?.variant?.color?.code || "",
      },
      price: toNumber(item?.variant?.price),
      priceFinal: toNumber(
        item?.variant?.priceFinal ?? item?.variant?.price_final,
      ),
      percentDiscount:
        item?.variant?.percentDiscount != null ||
        item?.variant?.percent_discount != null
          ? toNumber(
              item?.variant?.percentDiscount ?? item?.variant?.percent_discount,
            )
          : undefined,
      product: item?.variant?.product
        ? {
            id:
              item?.variant?.product?._id ||
              item?.variant?.product?.id ||
              item?.variant?.product?.productId ||
              item?.variant?.product?.product_id ||
              "",
            slug: item?.variant?.product?.slug,
            name: item?.variant?.product?.name,
          }
        : undefined,
    },
    size: {
      id:
        item?.size?._id ||
        item?.size?.id ||
        item?.sizeId ||
        item?.size_id ||
        "",
      value: item?.size?.value ?? "",
      description: item?.size?.description,
    },
    quantity: toNumber(item?.quantity, 1),
    price: toNumber(item?.price),
    productName: item?.productName || item?.product_name || "",
    image: item?.image || "",
    isSelected: Boolean(item?.isSelected ?? item?.is_selected ?? true),
    isAvailable: Boolean(item?.isAvailable ?? item?.is_available ?? true),
    unavailableReason: item?.unavailableReason || item?.unavailable_reason,
  }));

  return {
    id: raw._id || raw.id || raw.cartId || raw.cart_id || "",
    userId: raw.userId || raw.user_id || raw.user || "",
    cartItems,
    totalQuantity:
      raw.totalQuantity ??
      raw.total_quantity ??
      cartItems.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice:
      raw.totalPrice ??
      raw.total_price ??
      cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };
};

const normalizePreview = (raw: any) => {
  if (!raw || typeof raw !== "object") return raw;

  const items = Array.isArray(raw.items) ? raw.items : [];
  const discount = toNumber(raw.discount);
  const shippingFee = toNumber(raw.shippingFee ?? raw.shipping_fee, 30000);
  const subTotal = toNumber(raw.subTotal ?? raw.sub_total);
  const totalPrice = toNumber(
    raw.totalPrice ?? raw.total ?? subTotal + shippingFee - discount,
  );
  const coupon = raw.coupon || null;

  return {
    items: items.length,
    itemsDetail: items.map((item: any) => ({
      productName: item?.productName || item?.product_name || "",
      color: {
        name: item?.variant?.color?.name || "",
        code: item?.variant?.color?.code || "",
      },
      sizeValue: item?.size?.value ?? "",
      price: toNumber(item?.price),
      quantity: toNumber(item?.quantity, 1),
      image: item?.image || "",
      totalPrice: toNumber(item?.price) * toNumber(item?.quantity, 1),
    })),
    totalQuantity: items.reduce(
      (sum: number, item: any) => sum + toNumber(item?.quantity, 1),
      0,
    ),
    subTotal,
    discount,
    shippingFee,
    totalPrice,
    couponApplied: Boolean(coupon),
    couponDetail: coupon
      ? {
          code: coupon.code,
          type: coupon.type,
          value: toNumber(coupon.value),
          maxDiscount:
            coupon.maxDiscount !== null && coupon.maxDiscount !== undefined
              ? toNumber(coupon.maxDiscount)
              : undefined,
        }
      : undefined,
  };
};

const withNormalizedCart = <T extends { data: ApiResponse }>(
  response: T,
): T => {
  const payload = response.data;
  const rawCart = payload.cart ?? payload.data;
  const normalized = normalizeCart(rawCart);

  return {
    ...response,
    data: {
      ...payload,
      cart: normalized || undefined,
      data: (normalized ?? payload.data) as any,
    },
  };
};

export const cartService = {
  // Lấy giỏ hàng hiện tại
  getCart: (): Promise<{ data: ApiResponse<Cart> }> => {
    console.log("🛒 CartService: Getting cart...");
    return axiosInstanceAuth
      .get("/api/v1/cart")
      .then((response) => {
        console.log("🛒 CartService: Cart response received:", response.data);
        return withNormalizedCart(response);
      })
      .catch((error) => {
        console.error(
          "🛒 CartService: Error getting cart:",
          error.response?.data || error.message,
        );
        throw error;
      });
  },

  // Thêm sản phẩm vào giỏ hàng
  addToCart: (data: AddToCartRequest): Promise<{ data: ApiResponse<Cart> }> => {
    console.log("🛒 CartService: Adding to cart:", data);
    return axiosInstanceAuth
      .post("/api/v1/cart/items", data)
      .then((response) => {
        console.log("🛒 CartService: Add to cart response:", response.data);
        return withNormalizedCart(response);
      })
      .catch((error) => {
        console.error(
          "🛒 CartService: Error adding to cart:",
          error.response?.data || error.message,
        );
        throw error;
      });
  },

  // Cập nhật số lượng sản phẩm
  updateCartItemQuantity: (
    itemId: string,
    data: UpdateCartItemRequest,
  ): Promise<{ data: ApiResponse<Cart> }> => {
    console.log("🛒 CartService: Updating cart item quantity:", itemId, data);
    return axiosInstanceAuth
      .put(`/api/v1/cart/items/${itemId}`, data)
      .then((response) => {
        console.log("🛒 CartService: Update quantity response:", response.data);
        return withNormalizedCart(response);
      })
      .catch((error) => {
        console.error(
          "🛒 CartService: Error updating quantity:",
          error.response?.data || error.message,
        );
        throw error;
      });
  },

  // Chọn/bỏ chọn sản phẩm
  toggleCartItem: (
    itemId: string,
    isSelected: boolean,
  ): Promise<{ data: ApiResponse<Cart> }> => {
    console.log("🛒 CartService: Toggling cart item:", itemId, isSelected);
    return axiosInstanceAuth
      .patch(`/api/v1/cart/items/${itemId}/select`, { isSelected })
      .then((response) => {
        console.log("🛒 CartService: Toggle item response:", response.data);
        return response;
      })
      .catch((error) => {
        console.error(
          "🛒 CartService: Error toggling item:",
          error.response?.data || error.message,
        );
        throw error;
      });
  },

  // Xóa một sản phẩm trong giỏ
  removeCartItem: (itemId: string): Promise<{ data: ApiResponse<Cart> }> => {
    console.log("🛒 CartService: Removing cart item:", itemId);
    return axiosInstanceAuth.delete(`/api/v1/cart/items/${itemId}`);
  },

  // Xóa toàn bộ giỏ hàng
  clearCart: (): Promise<{ data: ApiResponse }> => {
    console.log("🛒 CartService: Clearing cart");
    return axiosInstanceAuth
      .delete("/api/v1/cart")
      .then((response) => {
        console.log("🛒 CartService: Clear cart response:", response.data);
        return response;
      })
      .catch((error) => {
        console.error(
          "🛒 CartService: Error clearing cart:",
          error.response?.data || error.message,
        );
        throw error;
      });
  },

  // Xem trước đơn hàng trước khi tạo
  previewBeforeOrder: (
    data: PreviewOrderRequest = {},
  ): Promise<{ data: ApiResponse }> => {
    console.log("🛒 CartService: Previewing order:", data);
    return axiosInstanceAuth
      .post("/api/v1/cart/preview", data)
      .then((response) => {
        console.log("🛒 CartService: Preview order response:", response.data);
        const payload = response.data || {};
        const preview = normalizePreview(payload.preview ?? payload.data);
        return {
          ...response,
          data: {
            ...payload,
            preview,
          },
        };
      })
      .catch((error) => {
        console.error(
          "🛒 CartService: Error previewing order:",
          error.response?.data || error.message,
        );
        throw error;
      });
  },
};

export default cartService;
