import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import type {
  BlogAiGenerateInput,
  BlogAiGenerated,
  BlogArticleDetail,
  BlogArticleListItem,
  BlogNewsCard,
  TrendingKeyword,
} from "../models/blog.model";

const BASE = "/api/v1/blog";

type Paginated<T> = {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export const blogPublicApi = {
  async getFashionNews(limit = 3): Promise<BlogNewsCard[]> {
    const res = await axiosInstance.get<{ success: boolean; data: BlogNewsCard[] }>(
      `${BASE}/news`,
      { params: { limit, _ts: Date.now() } },
    );
    return res.data.data;
  },

  async getArticle(slug: string): Promise<BlogArticleDetail> {
    const res = await axiosInstance.get<{ success: boolean; data: BlogArticleDetail }>(
      `${BASE}/articles/${slug}`,
    );
    return res.data.data;
  },

  async getTrendingKeywords(): Promise<TrendingKeyword[]> {
    const res = await axiosInstance.get<{ success: boolean; data: TrendingKeyword[] }>(
      `${BASE}/trending-keywords`,
    );
    return res.data.data;
  },
};

export const blogAdminApi = {
  async listArticles(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<{ items: BlogArticleListItem[]; pagination: Paginated<BlogArticleListItem>["pagination"] }> {
    const res = await axiosInstanceAuth.get<Paginated<BlogArticleListItem>>(
      `${BASE}/admin/articles`,
      { params },
    );
    return { items: res.data.data, pagination: res.data.pagination };
  },

  async getArticle(id: string): Promise<BlogArticleDetail> {
    const res = await axiosInstanceAuth.get<{ success: boolean; data: BlogArticleDetail }>(
      `${BASE}/admin/articles/${id}`,
    );
    return res.data.data;
  },

  async generate(input: BlogAiGenerateInput): Promise<BlogAiGenerated> {
    const res = await axiosInstanceAuth.post<{ success: boolean; data: BlogAiGenerated }>(
      `${BASE}/admin/articles/generate`,
      input,
    );
    return res.data.data;
  },

  async uploadCoverImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("image", file);
    const res = await axiosInstanceAuth.post<{
      success: boolean;
      data: { url: string };
    }>(`${BASE}/admin/articles/cover-image`, formData, {
      timeout: 60000,
    });
    return res.data.data.url;
  },

  async createDraftFromAi(
    generation: BlogAiGenerateInput,
    coverImageUrl?: string,
  ): Promise<BlogArticleDetail> {
    const res = await axiosInstanceAuth.post<{ success: boolean; data: BlogArticleDetail }>(
      `${BASE}/admin/articles/generate-draft`,
      { generation, coverImageUrl },
    );
    return res.data.data;
  },

  async create(article: Record<string, unknown>): Promise<BlogArticleDetail> {
    const res = await axiosInstanceAuth.post<{ success: boolean; data: BlogArticleDetail }>(
      `${BASE}/admin/articles`,
      article,
    );
    return res.data.data;
  },

  async update(id: string, article: Record<string, unknown>): Promise<BlogArticleDetail> {
    const res = await axiosInstanceAuth.put<{ success: boolean; data: BlogArticleDetail }>(
      `${BASE}/admin/articles/${id}`,
      article,
    );
    return res.data.data;
  },

  async regenerate(id: string, input: BlogAiGenerateInput): Promise<{
    article: BlogArticleDetail;
    generated: BlogAiGenerated;
  }> {
    const res = await axiosInstanceAuth.post<{
      success: boolean;
      data: { article: BlogArticleDetail; generated: BlogAiGenerated };
    }>(`${BASE}/admin/articles/${id}/regenerate`, input);
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstanceAuth.delete(`${BASE}/admin/articles/${id}`);
  },
};
