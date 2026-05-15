import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import { cartApi } from "../repositories/cart.repository";
import {
  CART_UPDATED_EVENT,
  getCartItemCount,
} from "../utils/cartEvents";
import { extractCartFromApiResponse } from "../utils/normalize-cart-api";

export function useCartCount(): number {
  const { isAuthenticated } = useAuth();
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setCount(0);
      return;
    }

    try {
      const response = await cartApi.getCart();
      if (response.data.success) {
        setCount(getCartItemCount(extractCartFromApiResponse(response.data)));
      } else {
        setCount(0);
      }
    } catch {
      setCount(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const handleCartUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ count?: number }>;
      if (typeof customEvent.detail?.count === "number") {
        setCount(customEvent.detail.count);
        return;
      }
      void refresh();
    };

    window.addEventListener(CART_UPDATED_EVENT, handleCartUpdated);
    return () =>
      window.removeEventListener(CART_UPDATED_EVENT, handleCartUpdated);
  }, [refresh]);

  return count;
}
