import type { WishlistProduct } from "../wishlist.model";

export interface WishlistListApiResponse {
  success: boolean;
  message?: string;
  wishlist?: WishlistProduct[];
}
