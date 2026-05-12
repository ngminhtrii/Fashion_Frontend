import { axiosInstanceAuth } from "../utils/axiosIntance";

export interface CartItem {
  _id: string;
  variant: {
    _id: string;
    color: {
      name: string;
      code: string;
    };
    price: number;
    priceFinal: number;
    product?: {
      _id: string;
      name?: string;
    };
  };
  size: {
    _id: string;
    value: string | number;
  };
  quantity: number;
  price: number;
  productName: string;
  image: string;
  isSelected: boolean;
  isAvailable: boolean;
  unavailableReason?: string;
}

export interface Cart {
  _id: string;
  user: string;
  cartItems: CartItem[];
  totalQuantity: number;
  totalPrice: number;
}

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
    _id: item?._id || item?.id || item?.cart_item_id || "",
    variant: {
      _id: item?.variant?._id || item?.variant?.id || item?.variant_id || "",
      color: {
        name: item?.variant?.color?.name || "",
        code: item?.variant?.color?.code || "",
      },
      price: toNumber(item?.variant?.price),
      priceFinal: toNumber(item?.variant?.priceFinal ?? item?.variant?.price_final),
      product: item?.variant?.product
        ? {
            _id:
              item?.variant?.product?._id ||
              item?.variant?.product?.id ||
              item?.variant?.product?.product_id ||
              "",
            name: item?.variant?.product?.name,
          }
        : undefined,
    },
    size: {
      _id: item?.size?._id || item?.size?.id || item?.size_id || "",
      value: item?.size?.value ?? "",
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
    _id: raw._id || raw.id || raw.cart_id || "",
    user: raw.user || raw.userId || raw.user_id || "",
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
  getCart: (): Promise<{ data: { success: boolean; cart: Cart } }> =>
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
    data: { quantity: number }
  ): Promise<{ data: any }> =>
    axiosInstanceAuth.put(`/api/v1/cart/items/${itemId}`, data),

  // Toggle chọn sản phẩm
  toggleSelectCartItem: (
    itemId: string,
    isSelected: boolean,
  ): Promise<{ data: any }> =>
    axiosInstanceAuth.patch(`/api/v1/cart/items/${itemId}/select`, { isSelected }),

  // Xóa sản phẩm đã chọn
  removeSelectedItems: (): Promise<{ data: any }> =>
    axiosInstanceAuth.delete("/api/v1/cart/items"),

  // Xóa toàn bộ giỏ hàng
  clearCart: (): Promise<{ data: any }> =>
    axiosInstanceAuth.delete("/api/v1/cart"),

  // Xem trước đơn hàng trước khi tạo
  previewBeforeOrder: (
    data: PreviewOrderData = {}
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

export default cartApi;
