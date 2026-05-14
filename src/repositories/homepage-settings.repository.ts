import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import type { HomepageSettings } from "../models/homepage-settings.model";

const BASE = "/api/v1/homepage-settings";

const CACHE_MS = 60_000;
let homepageCache: { data: HomepageSettings; expires: number } | null = null;

export const homepageSettingsApi = {
  async getPublic(): Promise<HomepageSettings> {
    const now = Date.now();
    if (homepageCache && homepageCache.expires > now) {
      return homepageCache.data;
    }
    const res = await axiosInstance.get<{ success: boolean; data: HomepageSettings }>(
      BASE,
    );
    const data = res.data.data;
    homepageCache = { data, expires: now + CACHE_MS };
    return data;
  },

  invalidateCache() {
    homepageCache = null;
  },

  async updateAdmin(payload: Partial<HomepageSettings>): Promise<HomepageSettings> {
    const res = await axiosInstanceAuth.put<{ success: boolean; data: HomepageSettings }>(
      BASE,
      payload,
    );
    homepageCache = null;
    return res.data.data;
  },
};

export const uploadBannerFile = async (
  file: File,
): Promise<{ url: string; publicId: string }> => {
  const form = new FormData();
  form.append("file", file);
  const res = await axiosInstanceAuth.post<{
    success: boolean;
    data: { url: string; publicId: string };
  }>("/api/v1/admin/uploads/banner", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data;
};
