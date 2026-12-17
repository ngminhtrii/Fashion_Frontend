import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import type { ProductListApiResponse } from "../models/response/product-list-api-response.model";
import type {
  CompareApiEnvelope,
  CompareCandidate,
  CompareResult,
} from "../models/product-compare.model";
import type { ProductListQueryParams } from "../models/request/product-list-query-request.model";
import type { ProductStatusUpdateRequest } from "../models/request/product-status-update-request.model";

export type { Product, ProductImage } from "../models/product.model";
export type { ProductListApiResponse } from "../models/response/product-list-api-response.model";
export type { ProductListQueryParams } from "../models/request/product-list-query-request.model";
export type { ProductStatusUpdateRequest } from "../models/request/product-status-update-request.model";

export type ProductImportError = {
  row: number;
  field: string;
  message: string;
};

export type ProductImportResult = {
  mode: "preview" | "commit";
  committed: boolean;
  rowCount: number;
  productCount: number;
  variantCount: number;
  skuCount: number;
  errorCount: number;
  errors: ProductImportError[];
};

const PRODUCT = "/api/v1/admin/products";
const PRODUCT_USER = "/api/v1/products";

export const productApi = {
  /**
   * Lấy danh sách sản phẩm
   * @param params - Các tham số query
   * @returns Danh sách sản phẩm
   */
  getAll: async (params?: ProductListQueryParams) => {
    const res = await axiosInstanceAuth.get(PRODUCT, {
      params: { limit: 100, ...params, includeInactive: true },
    });
    return { ...res, data: res.data as ProductListApiResponse };
  },
  /**
   * Lấy danh sách sản phẩm đã xóa
   * @returns Danh sách sản phẩm đã xóa
   */
  getDeleted: async (params?: ProductListQueryParams) => {
    const res = await axiosInstanceAuth.get(`${PRODUCT}/deleted`, {
      params: { limit: 100, ...params },
    });
    return { ...res, data: res.data as ProductListApiResponse };
  },
  /**
   * Lấy chi tiết sản phẩm theo ID
   * @param id - ID sản phẩm
   * @returns Chi tiết sản phẩm
   */
  getDetailById: async (id: string) => {
    const res = await axiosInstanceAuth.get(`${PRODUCT}/${id}`);
    const raw = res.data;
    const normObj: Record<string, unknown> =
      raw !== null &&
      raw !== undefined &&
      typeof raw === "object" &&
      !Array.isArray(raw)
        ? { ...(raw as Record<string, unknown>) }
        : {};
    const productPayload = (normObj.data as unknown) || normObj.product || null;
    return {
      ...res,
      data: {
        ...normObj,
        product: productPayload,
      },
    };
  },
  /**
   * Tạo sản phẩm
   * @param data - Dữ liệu sản phẩm
   * @returns Sản phẩm
   */
  create: async (data: unknown) => {
    const res = await axiosInstanceAuth.post(PRODUCT, data);
    return { ...res, data: res.data as ProductListApiResponse };
  },
  /**
   * Cập nhật sản phẩm
   * @param id - ID sản phẩm
   * @param data - Dữ liệu sản phẩm
   * @returns Sản phẩm
   */
  update: async (id: string, data: unknown) => {
    const res = await axiosInstanceAuth.put(`${PRODUCT}/${id}`, data);
    return { ...res, data: res.data as ProductListApiResponse };
  },
  /**
   * Xóa sản phẩm
   * @param id - ID sản phẩm
   * @returns Sản phẩm
   */
  delete: async (id: string) => {
    const res = await axiosInstanceAuth.delete(`${PRODUCT}/${id}`);
    return { ...res, data: res.data as ProductListApiResponse };
  },
  /**
   * Khôi phục sản phẩm
   * @param id - ID sản phẩm
   * @returns Sản phẩm
   */
  restore: async (id: string) => {
    const res = await axiosInstanceAuth.post(`${PRODUCT}/${id}/restore`);
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  /**
   * Cập nhật trạng thái sản phẩm
   * @param id - ID sản phẩm
   * @param data - Dữ liệu trạng thái sản phẩm
   * @returns Sản phẩm
   */
  updateStatus: async (id: string, data: ProductStatusUpdateRequest) => {
    const res = await axiosInstanceAuth.patch(`${PRODUCT}/${id}/status`, data);
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  /**
   * Cập nhật trạng thái tồn kho sản phẩm
   * @param id - ID sản phẩm
   * @returns Sản phẩm
   */
  updateStockStatus: async (id: string) => {
    const res = await axiosInstanceAuth.post(
      `${PRODUCT}/${id}/update-stock-status`,
    );
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  /**
   * Lấy danh sách sản phẩm
   * @param params - Các tham số query
   * @returns Danh sách sản phẩm
   */
  getAllProductUser: async (
    params?: ProductListQueryParams,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(PRODUCT_USER, {
      params,
    });
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  getStoreStats: async (): Promise<{
    data: {
      success: boolean;
      message: string;
      data: {
        productCount: number;
        averageRating: number;
        reviewCount: number;
      };
    };
  }> => {
    const res = await axiosInstance.get(`${PRODUCT_USER}/store-stats`);
    return { data: res.data };
  },
  /**
   * Lấy danh sách sản phẩm mới
   * @param params - Các tham số query
   * @returns Danh sách sản phẩm mới
   */
  getAllProductNew: async (
    params?: ProductListQueryParams,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      `${PRODUCT_USER}/new-arrivals`,
      {
        params,
      },
    );
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  /**
   * Lấy chi tiết sản phẩm theo ID
   * @param id - ID sản phẩm
   * @returns Chi tiết sản phẩm
   */
  getProductById: async (
    id: string,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      `${PRODUCT_USER}/${id}`,
    );
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  /**
   * Lấy chi tiết sản phẩm theo slug
   * @param slug - Slug sản phẩm
   * @returns Chi tiết sản phẩm
   */
  getProductBySlug: async (
    slug: string,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      `${PRODUCT_USER}/slug/${slug}`,
    );
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
  compareProducts: async (slugs: string[]) => {
    const res = await axiosInstance.get<CompareApiEnvelope<CompareResult>>(
      `${PRODUCT_USER}/compare`,
      { params: { slugs: slugs.join(",") } },
    );
    return res.data;
  },
  searchCompareProducts: async (params: {
    type: string;
    q?: string;
    exclude?: string;
  }) => {
    const res = await axiosInstance.get<CompareApiEnvelope<CompareCandidate[]>>(
      `${PRODUCT_USER}/compare/suggestions`,
      { params },
    );
    return res.data;
  },
  downloadImportTemplate: async () => {
    const res = await axiosInstanceAuth.get(`${PRODUCT}/import/template`, {
      responseType: "blob",
      timeout: 60000,
    });
    return res.data as Blob;
  },
  importFile: async (file: File, mode: "preview" | "commit") => {
    const form = new FormData();
    form.append("importFile", file);
    form.append("mode", mode);
    const res = await axiosInstanceAuth.post(`${PRODUCT}/import`, form, {
      timeout: 120000,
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
    return res.data as {
      success: boolean;
      message: string;
      data: ProductImportResult;
    };
  },
  getRelatedProducts: async (
    productId: string,
    params?: ProductListQueryParams,
  ): Promise<{ data: ProductListApiResponse }> => {
    const res = await axiosInstance.get<ProductListApiResponse>(
      `${PRODUCT_USER}/related/${productId}`,
      { params },
    );
    return {
      ...res,
      data: res.data as ProductListApiResponse,
    };
  },
};

export const productAdminService = {
  getProducts: productApi.getAll,
  getDeletedProducts: productApi.getDeleted,
  getProductById: productApi.getDetailById,
  createProduct: productApi.create,
  updateProduct: productApi.update,
  deleteProduct: productApi.delete,
  restoreProduct: productApi.restore,
  updateProductStatus: productApi.updateStatus,
  updateStockStatus: productApi.updateStockStatus,
};

export const productPublicService = {
  getProducts: productApi.getAllProductUser,
  getNewArrivals: productApi.getAllProductNew,
  getProductById: productApi.getProductById,
  getProductBySlug: productApi.getProductBySlug,
  compareProducts: productApi.compareProducts,
  searchCompareProducts: productApi.searchCompareProducts,
  getRelatedProducts: productApi.getRelatedProducts,
  getStoreStats: productApi.getStoreStats,
};
