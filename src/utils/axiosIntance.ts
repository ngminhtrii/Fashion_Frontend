import axios, {
  AxiosAdapter,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { toast } from "react-hot-toast";

// Khóa API
const API_URL = import.meta.env.VITE_API_URL;
const DISABLE_REAL_API = import.meta.env.VITE_DISABLE_REAL_API === "true";

const buildOfflinePayload = (url?: string, method?: string) => {
  const normalizedMethod = (method || "get").toLowerCase();
  const normalizedUrl = url || "";

  const basePayload = {
    success: true,
    message: "Offline mode: real API is disabled",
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

  // Keep auth flow from crashing when UI still triggers login.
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
      message: "Offline mode: real API is disabled",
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
  config: InternalAxiosRequestConfig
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

// Tạo instance axios với baseURL
export const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000, // 20 giây
  ...(DISABLE_REAL_API ? { adapter: offlineAdapter } : {}),
});

// Instance dùng cho các route yêu cầu authentication
export const axiosInstanceAuth = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
  ...(DISABLE_REAL_API ? { adapter: offlineAdapter } : {}),
});

// Thêm _retry property vào InternalAxiosRequestConfig
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Request interceptor cho authenticated routes
axiosInstanceAuth.interceptors.request.use(
  (config) => {
    const accessToken =
      localStorage.getItem("accessToken") || localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor cho authenticated routes
axiosInstanceAuth.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (DISABLE_REAL_API) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as CustomAxiosRequestConfig;

    // Kiểm tra nếu lỗi 401 (Unauthorized) và chưa thử refresh token
    if (
      error.response &&
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        // Gọi API refresh token bằng httpOnly cookie
        const response = await axios.post(
          `${API_URL}/api/v1/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        if (response.data.success) {
          const { accessToken: newAccessToken } = response.data.data;

          // Lưu token mới vào localStorage
          localStorage.setItem("accessToken", newAccessToken);
          localStorage.setItem("token", newAccessToken);

          // Cập nhật Authorization header và thực hiện lại request
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          // Thực hiện lại request ban đầu với token mới
          return axiosInstanceAuth(originalRequest as AxiosRequestConfig);
        } else {
          // Nếu refresh không thành công, đăng xuất
          localStorage.removeItem("token");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");

          window.location.href = "/login";
          return Promise.reject(error);
        }
      } catch (refreshError) {
        // Xử lý lỗi refresh token
        localStorage.removeItem("token");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");

        // Không hiển thị toast ở đây để tránh conflict với logout toast
        // toast.error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // Xử lý các lỗi khác 401
    if (error.response) {
      const errorMessage = error.response.data?.message || "Có lỗi xảy ra";

      // Tối ưu: Không hiển thị toast cho một số endpoint cụ thể để tránh delay
      const skipToastUrls = [
        "/api/v1/auth/login",
        "/api/v1/auth/logout",
        "/api/v1/orders/vnpay/callback",
        "/api/v1/orders/vnpay/ipn",
      ];

      const shouldSkipToast =
        error.config &&
        error.config.url &&
        skipToastUrls.some((url) => error.config.url.includes(url));

      if (!shouldSkipToast && error.response.status !== 401) {
        // Sử dụng setTimeout để tránh block UI
        setTimeout(() => {
          toast.error(errorMessage);
        }, 0);
      }
    } else if (error.request) {
      // Request gửi đi nhưng không nhận được response
      setTimeout(() => {
        toast.error("Không thể kết nối với máy chủ");
      }, 0);
    } else {
      // Lỗi khi thiết lập request
      setTimeout(() => {
        toast.error("Có lỗi xảy ra khi gửi yêu cầu");
      }, 0);
    }

    return Promise.reject(error);
  }
);

export default { axiosInstance, axiosInstanceAuth };
