import type { Cart, CartItem } from "../models/cart.model";
import type { CartOrderPreviewResponse } from "../models/response/cart-order-preview-response.model";
import { calcShippingFee } from "./shipping-fee";

const toNumber = (value: unknown): number => {
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string") return Number(value) || 0;
  if (
    value &&
    typeof value === "object" &&
    "toNumber" in value &&
    typeof (value as { toNumber: () => number }).toNumber === "function"
  ) {
    return Number((value as { toNumber: () => number }).toNumber()) || 0;
  }
  return Number(value) || 0;
};

type RawRecord = Record<string, unknown>;

function normalizeCartItem(raw: RawRecord): CartItem {
  const variant = (raw.variant ?? {}) as RawRecord;
  const color = (variant.color ?? {}) as RawRecord;
  const product = (variant.product ?? {}) as RawRecord;
  const size = (raw.size ?? {}) as RawRecord;
  const variantPrice = toNumber(variant.price ?? raw.price);
  const percentDiscount = toNumber(variant.percentDiscount ?? 0);
  const priceFinal =
    percentDiscount > 0
      ? Math.round(variantPrice * (1 - percentDiscount / 100))
      : variantPrice;
  const itemPrice = toNumber(raw.price);

  return {
    id: String(raw.id ?? ""),
    variant: {
      id: String(variant.id ?? raw.variantId ?? ""),
      color: {
        name: String(color.name ?? "N/A"),
        code: String(color.code ?? "#000000"),
      },
      price: variantPrice,
      priceFinal: itemPrice || priceFinal,
      percentDiscount: percentDiscount || undefined,
      product: product.id
        ? {
            id: String(product.id),
            slug: product.slug ? String(product.slug) : undefined,
            name: product.name ? String(product.name) : undefined,
          }
        : undefined,
    },
    size: {
      id: String(size.id ?? raw.sizeId ?? ""),
      value: (size.value as string | number) ?? "N/A",
      description: size.description ? String(size.description) : undefined,
    },
    quantity: toNumber(raw.quantity),
    price: itemPrice,
    productName: String(raw.productName ?? product.name ?? ""),
    image: String(raw.image ?? ""),
    isSelected: raw.isSelected !== false,
    isAvailable: raw.isAvailable !== false,
    unavailableReason: raw.unavailableReason
      ? String(raw.unavailableReason)
      : undefined,
  };
}

/** Map Prisma cart (`items`) → frontend `Cart` (`cartItems`). */
export function normalizeCartFromApi(raw: unknown): Cart | null {
  if (!raw || typeof raw !== "object") return null;

  const cart = raw as RawRecord;
  const itemsRaw = (cart.cartItems ?? cart.items ?? []) as RawRecord[];
  const cartItems = itemsRaw.map(normalizeCartItem);

  let totalQuantity = toNumber(cart.totalQuantity);
  let totalPrice = toNumber(cart.totalPrice);

  if (!totalQuantity) {
    totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }
  if (!totalPrice) {
    totalPrice = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
  }

  return {
    id: String(cart.id ?? ""),
    userId: String(cart.userId ?? ""),
    cartItems,
    totalQuantity,
    totalPrice,
    subTotal: cart.subTotal != null ? toNumber(cart.subTotal) : undefined,
    createdAt: cart.createdAt ? String(cart.createdAt) : undefined,
    updatedAt: cart.updatedAt ? String(cart.updatedAt) : undefined,
  };
}

/** Axios body: `{ success, message, data: cart }` or legacy `{ cart }`. */
export function extractCartFromApiResponse(payload: unknown): Cart | null {
  if (!payload || typeof payload !== "object") return null;
  const body = payload as RawRecord;
  return normalizeCartFromApi(body.cart ?? body.data ?? null);
}

/** Preview API returns `{ data: { subTotal, shippingFee, discount, total, coupon, items } }`. */
export function extractOrderPreview(
  payload: unknown,
): CartOrderPreviewResponse | null {
  if (!payload || typeof payload !== "object") return null;
  const body = payload as RawRecord;
  const raw = (body.data ?? body.preview) as RawRecord | null | undefined;
  if (!raw || typeof raw !== "object") return null;

  const items = Array.isArray(raw.items) ? (raw.items as RawRecord[]) : [];
  const subTotal = toNumber(raw.subTotal);
  const discount = toNumber(raw.discount);
  const shippingFee =
    raw.shippingFee == null ? calcShippingFee(subTotal) : toNumber(raw.shippingFee);
  const totalQuantity = items.reduce(
    (sum, item) => sum + toNumber(item.quantity),
    0,
  );
  const coupon = raw.coupon as RawRecord | null | undefined;
  const couponType = coupon?.type === "fixed" ? "fixed" : "percent";

  return {
    items: items.length,
    itemsDetail: [],
    totalQuantity,
    subTotal,
    discount,
    shippingFee,
    totalPrice: toNumber(raw.total ?? raw.totalPrice) || subTotal + shippingFee - discount,
    couponApplied: Boolean(coupon && coupon.code),
    couponDetail:
      coupon && coupon.code
        ? {
            code: String(coupon.code),
            type: couponType,
            value: toNumber(coupon.value),
            maxDiscount:
              coupon.maxDiscount == null
                ? undefined
                : toNumber(coupon.maxDiscount),
          }
        : undefined,
  };
}
