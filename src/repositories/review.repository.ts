import { axiosInstanceAuth, axiosInstance } from "../utils/axiosIntance";
import type { Review, ReviewableProduct } from "../models/review.model";
import type { CreateReviewRequest } from "../models/request/create-review-request.model";
import type { UpdateReviewRequest } from "../models/request/update-review-request.model";
import type { ReviewListQueryParams } from "../models/request/review-list-query-request.model";
import type { ReviewApiResponse } from "../models/response/review-api-response.model";

export type {
  Review,
  ReviewableProduct,
  ReviewUserRef,
  ReviewProductRef,
  ReviewAvatar,
  ReviewableVariant,
  ReviewableSize,
  ReviewableVariantColor,
  ReviewableProductLine,
} from "../models/review.model";
export type { CreateReviewRequest } from "../models/request/create-review-request.model";
export type { UpdateReviewRequest } from "../models/request/update-review-request.model";
export type { ReviewListQueryParams } from "../models/request/review-list-query-request.model";
export type { ReviewApiResponse } from "../models/response/review-api-response.model";

const REVIEW = "/api/v1/users/reviews";
const PRODUCT = "/api/v1/products";

const multipartConfig = {
  transformRequest: [
    (payload: unknown, headers?: { delete?: (key: string) => void }) => {
      if (payload instanceof FormData && headers) {
        if (typeof headers.delete === "function") {
          headers.delete("Content-Type");
        } else {
          delete (headers as Record<string, unknown>)["Content-Type"];
          delete (headers as Record<string, unknown>)["content-type"];
        }
      }
      return payload;
    },
  ],
};

const toReviewFormData = (data: {
  orderId?: string;
  orderItemId?: string;
  rating?: number;
  content?: string;
  images?: File[];
  removeImageIds?: string[];
}) => {
  const form = new FormData();
  if (data.orderId) form.append("orderId", data.orderId);
  if (data.orderItemId) form.append("orderItemId", data.orderItemId);
  if (data.rating != null) form.append("rating", String(data.rating));
  if (data.content != null) form.append("content", data.content);
  data.images?.forEach((file) => form.append("images", file));
  if (data.removeImageIds && data.removeImageIds.length > 0) {
    form.append("removeImageIds", JSON.stringify(data.removeImageIds));
  }
  return form;
};

export const reviewApi = {
  /**
   * Lấy danh sách đánh giá của người dùng
   * @param params - Các tham số query
   * @returns Danh sách đánh giá của người dùng
   */
  getMyReviews: (
    params: ReviewListQueryParams = {},
  ): Promise<{ data: ReviewApiResponse<Review[]> }> =>
    axiosInstanceAuth.get(`${REVIEW}/my-reviews`, { params }),

  /**
   * Lấy danh sách đánh giá của sản phẩm
   * @param productId - ID sản phẩm
   * @param params - Các tham số query
   * @returns Danh sách đánh giá của sản phẩm
   */
  getReviewsByProduct: (
    productId: string,
    params: ReviewListQueryParams = {},
  ): Promise<{ data: ReviewApiResponse<Review[]> }> =>
    axiosInstance.get(`${PRODUCT}/${productId}/reviews`, { params }),

  /**
   * Tạo đánh giá
   * @param data - Dữ liệu đánh giá
   * @returns Đánh giá
   */
  createReview: (
    data: CreateReviewRequest,
  ): Promise<{ data: ReviewApiResponse<Review> }> =>
    axiosInstanceAuth.post(REVIEW, toReviewFormData(data), multipartConfig),

  /**
   * Cập nhật đánh giá
   * @param reviewId - ID đánh giá
   * @param data - Dữ liệu đánh giá
   * @returns Đánh giá
   */
  updateReview: (
    reviewId: string,
    data: UpdateReviewRequest,
  ): Promise<{ data: ReviewApiResponse<Review> }> =>
    axiosInstanceAuth.put(
      `${REVIEW}/${reviewId}`,
      toReviewFormData(data),
      multipartConfig,
    ),

  /**
   * Xóa đánh giá
   * @param reviewId - ID đánh giá
   * @returns Đánh giá
   */
  deleteReview: (reviewId: string): Promise<{ data: ReviewApiResponse }> =>
    axiosInstanceAuth.delete(`${REVIEW}/${reviewId}`),

  /**
   * Thích đánh giá
   * @param reviewId - ID đánh giá
   * @returns Đánh giá
   */
  likeReview: (
    reviewId: string,
  ): Promise<{ data: ReviewApiResponse<{ numberOfLikes: number }> }> =>
    axiosInstanceAuth.post(`${REVIEW}/${reviewId}/like`),

  /**
   * Lấy danh sách sản phẩm có thể đánh giá
   * @returns Danh sách sản phẩm có thể đánh giá
   */
  getReviewableProducts: (): Promise<{
    data: ReviewApiResponse<ReviewableProduct[]>;
  }> => axiosInstanceAuth.get(`${REVIEW}/reviewable-products`),
};

export default reviewApi;
