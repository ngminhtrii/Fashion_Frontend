import { axiosInstanceAuth } from "../utils/axiosIntance";
import type { Cart, CartItem } from "../models/cart.model";

export type { Cart, CartItem };

export interface PreviewOrderData {
  couponCode?: string;
}

export interface PreviewOrderResponse {
  success: boolean;
  message: string;
  preview: {
    items: number;
    itemsDetail: Array<{
      productName: string;
      color: { name: string; code: string };
      sizeValue: string | number;
      price: number;
      quantity: number;
      image: string;
      totalPrice: number;
    }>;
    totalQuantity: number;
    subTotal: number;
    discount: number;
    shippingFee: number;
    totalPrice: number;
    couponApplied: boolean;
    couponDetail?: {
      code: string;
      type: "percent" | "fixed";
      value: number;
      maxDiscount?: number;
    };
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

const normalizePreview = (raw: any): PreviewOrderResponse["preview"] => {
  if (!raw || typeof raw !== "object") {
    return {
      items: 0,
      itemsDetail: [],
      totalQuantity: 0,
      subTotal: 0,
      discount: 0,
      shippingFee: 0,
      totalPrice: 0,
      couponApplied: false,
    };
  }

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

export const cartApi = {
  // Lấy giỏ hàng hiện tại
  getCart: (): Promise<{ data: { success: boolean; message?: string; cart: Cart } }> =>
    axiosInstanceAuth.get("/api/v1/cart").then((response) => {
      const rawCart = response.data?.cart ?? response.data?.data;
      const cart = normalizeCart(rawCart);
      return {
        ...response,
        data: {
          ...response.data,
          cart: (cart || (rawCart as Cart)) as Cart,
        },
      };
    }),

  // Thêm sản phẩm vào giỏ hàng
  addToCart: (data: {
    variantId: string;
    sizeId: string;
    quantity: number;
  }): Promise<{ data: any }> =>
    axiosInstanceAuth.post("/api/v1/cart/items", data),

  // Cập nhật số lượng sản phẩm
  updateCartItem: (
    itemId: string,
    data: { quantity: number },
  ): Promise<{ data: any }> =>
    axiosInstanceAuth.put(`/api/v1/cart/items/${itemId}`, data),

  // Toggle chọn sản phẩm
  toggleSelectCartItem: (
    itemId: string,
    isSelected: boolean,
  ): Promise<{ data: any }> =>
    axiosInstanceAuth.patch(`/api/v1/cart/items/${itemId}/select`, {
      isSelected,
    }),

  // Xóa sản phẩm đã chọn
  removeSelectedItems: (): Promise<{ data: any }> =>
    axiosInstanceAuth.delete("/api/v1/cart/items"),

  // Xóa một sản phẩm trong giỏ
  removeCartItem: (itemId: string): Promise<{ data: any }> =>
    axiosInstanceAuth.delete(`/api/v1/cart/items/${itemId}`),

  // Xóa toàn bộ giỏ hàng
  clearCart: (): Promise<{ data: any }> =>
    axiosInstanceAuth.delete("/api/v1/cart"),

  // Xem trước đơn hàng trước khi tạo
  previewBeforeOrder: (
    data: PreviewOrderData = {},
  ): Promise<{ data: PreviewOrderResponse }> =>
    axiosInstanceAuth.post("/api/v1/cart/preview", data).then((response) => {
      const payload = response.data || {};
      const preview = normalizePreview(payload.preview ?? payload.data);
      return {
        ...response,
        data: {
          ...payload,
          preview,
        },
      };
    }),
};

export interface AddToCartRequest {
  variantId: string;
  sizeId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  cart?: Cart;
  preview?: PreviewOrderResponse["preview"];
}

export const cartService = {
  getCart: cartApi.getCart,
  addToCart: (data: AddToCartRequest) => cartApi.addToCart(data),
  updateCartItemQuantity: (itemId: string, data: UpdateCartItemRequest) =>
    cartApi.updateCartItem(itemId, data),
  toggleCartItem: (itemId: string, isSelected: boolean) =>
    cartApi.toggleSelectCartItem(itemId, isSelected),
  removeCartItem: (itemId: string) => cartApi.removeCartItem(itemId),
  removeSelectedItems: cartApi.removeSelectedItems,
  clearCart: cartApi.clearCart,
  previewBeforeOrder: (data: PreviewOrderData = {}) =>
    cartApi.previewBeforeOrder(data),
};

export default cartApi;
