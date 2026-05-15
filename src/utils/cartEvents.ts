import type { Cart } from "../models/cart.model";

export const CART_UPDATED_EVENT = "fashion:cart-updated";

export function getCartItemCount(cart?: Cart | null): number {
  if (!cart) return 0;
  if (cart.totalQuantity != null) return cart.totalQuantity;
  return cart.cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}

export function notifyCartUpdated(count?: number) {
  window.dispatchEvent(
    new CustomEvent(CART_UPDATED_EVENT, { detail: { count } }),
  );
}
