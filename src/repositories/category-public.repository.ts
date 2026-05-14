import { axiosInstance } from "../utils/axiosIntance";
import type { Category } from "../models/category.model";

const BASE = "/api/v1/categories";

const CACHE_MS = 30_000;
let categoriesCache: { data: Category[]; expires: number } | null = null;

export const categoryPublicApi = {
  async listActive(): Promise<Category[]> {
    const now = Date.now();
    if (categoriesCache && categoriesCache.expires > now) {
      return categoriesCache.data;
    }
    const res = await axiosInstance.get<{
      success: boolean;
      data: Category[];
    }>(BASE, {
      params: { isActive: "true", limit: 100, page: 1 },
    });
    const data = Array.isArray(res.data.data) ? res.data.data : [];
    categoriesCache = { data, expires: now + CACHE_MS };
    return data;
  },

  invalidateListCache() {
    categoriesCache = null;
  },

  async getBySlug(slug: string): Promise<Category> {
    const res = await axiosInstance.get<{ success: boolean; data: Category }>(
      `${BASE}/slug/${encodeURIComponent(slug)}`,
    );
    return res.data.data;
  },
};
