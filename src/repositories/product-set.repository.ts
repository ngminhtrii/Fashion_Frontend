import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import { parseApiList } from "../utils/apiList";
import type {
  CreateProductSetRequest,
  ProductSetDetail,
  ProductSetImage,
  ProductSetSummary,
  UpdateProductSetRequest,
} from "../models/product-set.model";

const BASE = "/api/v1/product-sets";

const unwrapData = <T>(payload: unknown): T | null => {
  if (payload == null || typeof payload !== "object") return null;
  const body = payload as Record<string, unknown>;
  if (body.data !== undefined) return body.data as T;
  return payload as T;
};

export const productSetApi = {
  list: async (params?: {
    isActive?: boolean;
    saleStatus?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await axiosInstance.get(BASE, { params });
    return {
      items: parseApiList<ProductSetSummary>(res.data),
      raw: res.data,
    };
  },

  getById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`${BASE}/${id}`);
    return unwrapData<ProductSetDetail>(res.data);
  },

  getBySlug: async (slug: string) => {
    const res = await axiosInstance.get(`${BASE}/slug/${slug}`);
    return unwrapData<ProductSetDetail>(res.data);
  },

  listByProduct: async (productId: string) => {
    const res = await axiosInstance.get(`${BASE}/by-product/${productId}`);
    return parseApiList<ProductSetSummary>(res.data);
  },

  create: async (data: CreateProductSetRequest) => {
    const res = await axiosInstanceAuth.post(BASE, data);
    return unwrapData<ProductSetDetail>(res.data);
  },

  update: async (id: string, data: UpdateProductSetRequest) => {
    const res = await axiosInstanceAuth.put(`${BASE}/${id}`, data);
    return unwrapData<ProductSetDetail>(res.data);
  },

  remove: async (id: string) => {
    await axiosInstanceAuth.delete(`${BASE}/${id}`);
  },

  toggleStatus: async (id: string, saleStatus: string) => {
    const res = await axiosInstanceAuth.patch(`${BASE}/${id}/status`, {
      saleStatus,
    });
    return unwrapData<ProductSetDetail>(res.data);
  },

  listImages: async (setId: string) => {
    const res = await axiosInstanceAuth.get(`${BASE}/${setId}/images`);
    return parseApiList<ProductSetImage>(res.data);
  },

  uploadImages: async (setId: string, files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append("images", file));
    const res = await axiosInstanceAuth.post(`${BASE}/${setId}/images`, form, {
      transformRequest: [
        (data, headers) => {
          if (data instanceof FormData && headers) {
            const headerBag = headers as { delete?: (key: string) => void };
            if (typeof headerBag.delete === "function") {
              headerBag.delete("Content-Type");
            } else {
              delete (headers as Record<string, unknown>)["Content-Type"];
              delete (headers as Record<string, unknown>)["content-type"];
            }
          }
          return data;
        },
      ],
    });
    return parseApiList<ProductSetImage>(res.data);
  },

  deleteUploadImage: async (setId: string, imageId: string) => {
    const res = await axiosInstanceAuth.delete(
      `${BASE}/${setId}/images/${imageId}`,
    );
    return parseApiList<ProductSetImage>(res.data);
  },

  updateImageVisibility: async (
    setId: string,
    items: Array<{ id: string; isVisible: boolean }>,
  ) => {
    const res = await axiosInstanceAuth.patch(
      `${BASE}/${setId}/images/visibility`,
      { items },
    );
    return parseApiList<ProductSetImage>(res.data);
  },

  syncImagesFromProducts: async (setId: string) => {
    const res = await axiosInstanceAuth.post(`${BASE}/${setId}/images/sync`);
    return parseApiList<ProductSetImage>(res.data);
  },
};
