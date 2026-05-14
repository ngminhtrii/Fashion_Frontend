export interface ReviewApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  product?: {
    id: string;
    name: string;
    slug: string;
    price: number;
    rating: number;
    numReviews: number;
    image: string | null;
  };
  reviewStats?: {
    totalReviews: number;
    avgRating: number;
    ratingDistribution: Record<number, { count: number; percentage: number }>;
  };
}
