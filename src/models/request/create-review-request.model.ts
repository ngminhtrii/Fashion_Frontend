export interface CreateReviewRequest {
  orderId: string;
  orderItemId: string;
  rating: number;
  content: string;
  images?: File[];
}
