import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import type {
  ProductQuestionAdmin,
  ProductQuestionPublic,
  ProductQuestionStatus,
} from "../models/product-question.model";

export type {
  ProductQuestionAdmin,
  ProductQuestionPublic,
  ProductQuestionStatus,
} from "../models/product-question.model";

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

type ListResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  pagination: Pagination;
};

type ItemResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

const PRODUCT = "/api/v1/products";
const ADMIN = "/api/v1/admin/product-questions";

export const productQuestionApi = {
  listAnswered: (
    productId: string,
    params: { page?: number; limit?: number } = {},
  ): Promise<{ data: ListResponse<ProductQuestionPublic[]> }> =>
    axiosInstance.get(`${PRODUCT}/${productId}/questions`, { params }),

  create: (
    productId: string,
    content: string,
  ): Promise<{ data: ItemResponse<unknown> }> =>
    axiosInstanceAuth.post(`${PRODUCT}/${productId}/questions`, { content }),

  listAdmin: (params: {
    status?: ProductQuestionStatus | "all";
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: ListResponse<ProductQuestionAdmin[]> }> =>
    axiosInstanceAuth.get(ADMIN, { params }),

  answer: (
    id: string,
    answer: string,
  ): Promise<{ data: ItemResponse<unknown> }> =>
    axiosInstanceAuth.patch(`${ADMIN}/${id}/answer`, { answer }),

  hide: (id: string): Promise<{ data: ItemResponse<unknown> }> =>
    axiosInstanceAuth.patch(`${ADMIN}/${id}/hide`),

  unhide: (id: string): Promise<{ data: ItemResponse<unknown> }> =>
    axiosInstanceAuth.patch(`${ADMIN}/${id}/unhide`),
};
