export interface CouponApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export interface CouponApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: CouponApiPagination;
}
