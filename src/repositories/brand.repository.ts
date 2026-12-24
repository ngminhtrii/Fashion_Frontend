import type {
  BrandStatusUpdatePayload,
  CreateBrandBody,
  UpdateBrandBody,
} from "../models/brand.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

const BRANDS = "/api/v1/brands";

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

const normalizeBrandRow = <T extends Record<string, unknown>>(brand: T) => {
  const row = brand as T & {
    id?: string;
    brand_id?: string;
    isActive?: boolean;
    is_active?: boolean;
    logoUrl?: string | null;
    logo_url?: string | null;
    logoPublicId?: string | null;
    logo_public_id?: string | null;
  };
  return {
    ...row,
    id: row.id || row.brand_id || "",
    isActive:
      typeof row.isActive === "boolean" ? row.isActive : !!row.is_active,
    logoUrl: row.logoUrl ?? row.logo_url ?? null,
    logoPublicId: row.logoPublicId ?? row.logo_public_id ?? null,
  };
};

const normalizeBrandResponse = <T extends { data?: { data?: unknown } }>(
  res: T,
): T => {
  const payload = res.data?.data;
  if (Array.isArray(payload)) {
    res.data!.data = payload.map((item) =>
      normalizeBrandRow(item as Record<string, unknown>),
    );
  } else if (payload && typeof payload === "object") {
    res.data!.data = normalizeBrandRow(payload as Record<string, unknown>);
  }
  return res;
};

export const brandApi = {
  /**
   * Lấy danh sách các brand
   * @returns {Promise<AxiosResponse<Brand[]>>}
   */
  getBrands: async (params?: { page?: number; limit?: number }) => {
    const res = await axiosInstanceAuth.get(BRANDS, {
      params: { limit: 100, ...params },
    });
    return normalizeBrandResponse(res);
  },

  /**
   * Lấy thông tin của một brand
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  getBrandById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`${BRANDS}/${id}`);
    return normalizeBrandResponse(res);
  },

  /**
   * Lấy danh sách các brand đã xóa
   * @returns {Promise<AxiosResponse<Brand[]>>}
   */
  getDeleted: async (params?: { page?: number; limit?: number }) => {
    const res = await axiosInstanceAuth.get(`${BRANDS}/deleted`, {
      params: { limit: 100, ...params },
    });
    return normalizeBrandResponse(res);
  },

  /**
   * Tạo mới một brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  create: async (data: CreateBrandBody, logo?: File | null) => {
    if (!logo) {
      return axiosInstanceAuth.post(BRANDS, data);
    }

    const formData = new FormData();
    formData.append("name", data.name);
    if (data.description != null) {
      formData.append("description", data.description);
    }
    formData.append("logo", logo);
    return axiosInstanceAuth.post(BRANDS, formData, multipartConfig);
  },

  /**
   * Cập nhật thông tin của một brand
   * @param id - ID của brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<Brand>>}
   */
  update: async (
    id: string,
    data: UpdateBrandBody,
    logo?: File | null,
    removeLogo = false,
  ) => {
    if (!logo && !removeLogo) {
      return axiosInstanceAuth.put(`${BRANDS}/${id}`, data);
    }

    const formData = new FormData();
    if (data.name != null) formData.append("name", data.name);
    if (data.description != null) {
      formData.append("description", data.description);
    }
    if (logo) formData.append("logo", logo);
    if (removeLogo) formData.append("removeLogo", "true");
    return axiosInstanceAuth.put(`${BRANDS}/${id}`, formData, multipartConfig);
  },

  /**
   * Xóa một brand
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  delete: async (id: string) => {
    return axiosInstanceAuth.delete(`${BRANDS}/${id}`);
  },

  /**
   * Khôi phục một brand đã xóa
   * @param id - ID của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  restore: async (id: string) => {
    return axiosInstanceAuth.post(`${BRANDS}/${id}/restore`);
  },

  /**
   * Cập nhật trạng thái của một brand
   * @param id - ID của brand
   * @param data - Dữ liệu của brand
   * @returns {Promise<AxiosResponse<void>>}
   */
  updateStatus: async (id: string, data: BrandStatusUpdatePayload) => {
    return axiosInstanceAuth.patch(`${BRANDS}/${id}/status`, data);
  },

  /**
   * Tải logo thương hiệu (multipart field: logo)
   */
  uploadLogo: async (id: string, formData: FormData) => {
    return axiosInstanceAuth.put(`${BRANDS}/${id}/logo`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * Xóa logo thương hiệu
   */
  removeLogo: async (id: string) => {
    return axiosInstanceAuth.delete(`${BRANDS}/${id}/logo`);
  },
};
