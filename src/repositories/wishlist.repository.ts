import type { WishlistAddApiResponse } from "../models/response/wishlist-add-api-response.model";
import type { WishlistListApiResponse } from "../models/response/wishlist-list-api-response.model";
import type { WishlistRemoveApiResponse } from "../models/response/wishlist-remove-api-response.model";
import type { WishlistProduct } from "../models/wishlist.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

const WISHLIST = "/api/v1/users/wishlist";

export function wishlistItemsFromListResponse(
  body: WishlistListApiResponse | undefined | null,
): WishlistProduct[] {
  if (!body?.success) return [];
  const raw = body.data ?? body.wishlist;
  return Array.isArray(raw) ? raw : [];
}

export const wishlistApi = {
  /**
   * Lấy danh sách sản phẩm yêu thích
   * @returns Danh sách sản phẩm yêu thích
   */
  getWishlist: () => axiosInstanceAuth.get<WishlistListApiResponse>(WISHLIST),

  /**
   * Thêm sản phẩm vào danh sách yêu thích
   * @param productId - ID sản phẩm
   * @param variantId - ID phiên bản sản phẩm
   * @returns Sản phẩm yêu thích
   */
  addToWishlist: (productId: string, variantId: string) =>
    axiosInstanceAuth.post<WishlistAddApiResponse>(WISHLIST, {
      productId,
      variantId,
    }),

  /**
   * Xóa sản phẩm khỏi danh sách yêu thích
   * @param wishlistItemId - ID sản phẩm yêu thích
   * @returns Sản phẩm yêu thích
   */
  removeFromWishlist: (wishlistItemId: string) =>
    axiosInstanceAuth.delete<WishlistRemoveApiResponse>(
      `${WISHLIST}/${wishlistItemId}`,
    ),
};
export default wishlistApi;
