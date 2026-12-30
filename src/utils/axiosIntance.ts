import axios, {
  AxiosAdapter,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL;
const DISABLE_REAL_API = import.meta.env.VITE_DISABLE_REAL_API === "true";

const buildOfflinePayload = (url?: string, method?: string) => {
  const normalizedMethod = (method || "get").toLowerCase();
  const normalizedUrl = url || "";

  const basePayload = {
    success: true,
    message: "Chế độ offline: API thực tế đã bị vô hiệu hóa",
    data: normalizedMethod === "get" ? [] : null,
    pagination: {
      page: 1,
      limit: 0,
      totalPages: 0,
      totalItems: 0,
      hasNext: false,
      hasPrev: false,
    },
  };

  if (normalizedUrl.includes("/auth/login")) {
    return {
      ...basePayload,
      data: {
        _id: "offline-user",
        name: "Offline User",
        email: "offline@example.com",
        role: "user",
        isVerified: true,
        isAdmin: false,
        token: "offline-token",
        refreshToken: "offline-refresh-token",
      },
    };
  }

  if (normalizedUrl.includes("homepage-settings")) {
    return {
      success: true,
      message: "Chế độ offline: API thực tế đã bị vô hiệu hóa",
      data: {
        id: "default",
        heroTitle: "",
        heroSubtitle: "",
        heroImageUrl: "",
        heroButtonText: "",
        heroButtonLink: "/products",
        sideTitle: "",
        sideSubtitle: "",
        sideImageUrl: "",
        updatedAt: new Date().toISOString(),
      },
    };
  }

  return basePayload;
};

const offlineAdapter: AxiosAdapter = async (
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> => {
  const payload = buildOfflinePayload(config.url, config.method);
  return {
    data: payload,
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: null,
  };
};

export const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
  ...(DISABLE_REAL_API ? { adapter: offlineAdapter } : {}),
});

export const axiosInstanceAuth = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
  ...(DISABLE_REAL_API ? { adapter: offlineAdapter } : {}),
});

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const stripJsonContentTypeForFormData = (
  config: InternalAxiosRequestConfig,
): void => {
  if (!(config.data instanceof FormData)) return;
  const headers = config.headers;
  if (!headers) return;
  if (typeof headers.delete === "function") {
    headers.delete("Content-Type");
    headers.delete("content-type");
    return;
  }
  delete (headers as Record<string, unknown>)["Content-Type"];
  delete (headers as Record<string, unknown>)["content-type"];
};

axiosInstanceAuth.interceptors.request.use(
  (config) => {
    stripJsonContentTypeForFormData(config);
    const accessToken =
      localStorage.getItem("accessToken") || localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstanceAuth.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (DISABLE_REAL_API) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as CustomAxiosRequestConfig;

    if (
      error.response &&
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const response = await axios.post(
          `${API_URL}/api/v1/auth/refresh-token`,
          {},
          { withCredentials: true },
        );

        if (response.data.success) {
          const { accessToken: newAccessToken } = response.data.data;

          localStorage.setItem("accessToken", newAccessToken);
          localStorage.setItem("token", newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          return axiosInstanceAuth(originalRequest as AxiosRequestConfig);
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");

          window.location.href = "/login";
          return Promise.reject(error);
        }
      } catch (refreshError) {
        localStorage.removeItem("token");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");

        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    const requestUrl = originalRequest?.url ?? "";
    if (requestUrl.includes("/api/v1/users/recently-viewed")) {
      return Promise.reject(error);
    }

    if (error.response) {
      const data = error.response.data as
        | { message?: string; errors?: { message?: string }[] }
        | undefined;
      const errorMessage =
        data?.errors?.[0]?.message ?? data?.message ?? "Có lỗi xảy ra";

      const skipToastUrls = [
        "/api/v1/auth/login",
        "/api/v1/auth/logout",
        "/api/v1/payment/vnpay/verify",
        "/api/v1/payment/vnpay-ipn",
      ];

      const shouldSkipToast =
        error.config &&
        error.config.url &&
        skipToastUrls.some((url) => error.config.url.includes(url));

      if (!shouldSkipToast && error.response.status !== 401) {
        setTimeout(() => {
          toast.error(errorMessage);
        }, 0);
      }
    } else if (error.request) {
      setTimeout(() => {
        toast.error("Không thể kết nối với máy chủ");
      }, 0);
    } else {
      setTimeout(() => {
        toast.error("Có lỗi xảy ra khi gửi yêu cầu");
      }, 0);
    }

    return Promise.reject(error);
  },
);

export default { axiosInstance, axiosInstanceAuth };
