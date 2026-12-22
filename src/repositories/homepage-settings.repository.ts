import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import { AppError } from "../exceptions/app-error";
import type { HomepageSettings } from "../models/homepage-settings.model";

const BASE = "/api/v1/homepage-settings";

export const homepageSettingsApi = {
  /**
   * Luôn gọi API — không cache in-memory: cache theo tab gây banner trang chủ
   * không cập nhật sau khi admin lưu ở tab khác hoặc sau khi chỉnh sửa rồi quay lại /.
   */
  async getPublic(): Promise<HomepageSettings> {
    const res = await axiosInstance.get<{
      success: boolean;
      data: HomepageSettings;
    }>(BASE, { params: { _ts: Date.now() } });
    return res.data.data;
  },

  invalidateCache() {
    /* giữ API để tương thích gọi sau khi lưu; không còn cache client */
  },

  async updateAdmin(
    payload: Partial<HomepageSettings>,
  ): Promise<HomepageSettings> {
    const res = await axiosInstanceAuth.put<{
      success: boolean;
      data: HomepageSettings;
    }>(BASE, payload);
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
    timeout: 120000,
    transformRequest: [
      (data, headers) => {
        if (data instanceof FormData && headers) {
          const h = headers as { delete?: (key: string) => void };
          if (typeof h.delete === "function") {
            h.delete("Content-Type");
          } else {
            delete (headers as Record<string, unknown>)["Content-Type"];
            delete (headers as Record<string, unknown>)["content-type"];
          }
        }
        return data;
      },
    ],
  });
  const payload = res.data?.data;
  if (!payload?.url) {
    throw new AppError("Phản hồi upload không hợp lệ");
  }
  return payload;
};
