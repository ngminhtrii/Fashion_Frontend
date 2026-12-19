export interface UpdateReviewRequest {
  rating?: number;
  content?: string;
  images?: File[];
  removeImageIds?: string[];
}
