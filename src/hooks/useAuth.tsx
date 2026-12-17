import React, {
  createContext,
  ReactNode,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { toast } from "react-hot-toast";
import authService from "../repositories/auth.repository";
import { jwtDecode } from "jwt-decode";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { AuthResponse } from "../models/response/auth-response.model";
import type { SessionInfo } from "../models/response/session-info-response.model";
import { clearWhitespace } from "../utils/string";
import { AppError } from "../exceptions/app-error";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  avatarUrl?: string | null;
  isVerified?: boolean;
  isActive?: boolean;
}

interface LoginResult {
  success: boolean;
  user: User;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<AuthResponse>;
  verifyOTP: (email: string, otp: string) => Promise<AuthResponse>;
  resetPassword: (
    token: string,
    password: string,
    confirmPassword: string,
  ) => Promise<AuthResponse>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<AuthResponse>;
  getSessions: () => Promise<AuthResponse<SessionInfo[]>>;
  logoutSession: (sessionId: string) => Promise<AuthResponse>;
  logoutAllOtherSessions: () => Promise<AuthResponse>;
  logoutAll: () => Promise<AuthResponse>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AUTH_STORAGE_KEYS = {
  token: "token",
  accessToken: "accessToken",
  refreshToken: "refreshToken",
  user: "user",
} as const;

const MOCK_ADMIN_CREDENTIALS = [
  { email: "admin", password: "admin" },
  { email: "admin@fashionstore.vn", password: "admin123" },
];

const createMockJwtToken = () => {
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    sub: "mock-admin-id",
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
  };

  const toBase64Url = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${toBase64Url(header)}.${toBase64Url(payload)}.mock-signature`;
};

const clearAuthStorage = () => {
  localStorage.removeItem(AUTH_STORAGE_KEYS.token);
  localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
  localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
  localStorage.removeItem(AUTH_STORAGE_KEYS.user);
};

const setAuthStorage = (token: string, user: User, refreshToken?: string) => {
  localStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  localStorage.setItem(AUTH_STORAGE_KEYS.accessToken, token);
  localStorage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(user));

  if (refreshToken) {
    localStorage.setItem(AUTH_STORAGE_KEYS.refreshToken, refreshToken);
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
  }
};

const parseApiError = (
  error: unknown,
  fallbackKey: string,
  t: TFunction,
): string => {
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as {
      response: {
        data?: {
          message?: string;
          errors?: Array<{ msg?: string; message?: string }>;
        };
      };
    };

    return (
      axiosError.response.data?.message ||
      axiosError.response.data?.errors?.[0]?.message ||
      axiosError.response.data?.errors?.[0]?.msg ||
      t(fallbackKey)
    );
  }

  if (error && typeof error === "object" && "request" in error) {
    return t(fallbackKey);
  }

  if (error instanceof AppError) {
    return error.message;
  }

  return t(fallbackKey);
};

const createMockAdminUser = (normalizedEmail: string): User => ({
  id: "mock-admin-id",
  name: "Admin Mock",
  email:
    normalizedEmail === "admin" ? "admin@fashionstore.vn" : normalizedEmail,
  role: "admin",
  avatarUrl: "",
  isVerified: true,
});

const mapAuthServiceUser = (authUser: {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  avatarUrl?: string | null;
  isVerified?: boolean;
  isActive?: boolean;
}): User => ({
  id: authUser.id,
  name: authUser.name,
  email: authUser.email,
  role: authUser.role,
  phone: authUser.phone,
  avatarUrl: authUser.avatarUrl,
  isVerified: authUser.isVerified,
  isActive: authUser.isActive,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearAuthState = useCallback(() => {
    clearAuthStorage();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const setAuthenticatedUser = useCallback(
    (authenticatedUser: User, token: string, refreshToken?: string) => {
      setAuthStorage(token, authenticatedUser, refreshToken);
      setUser(authenticatedUser);
      setIsAuthenticated(true);
    },
    [],
  );

  const checkStoredAuth = useCallback(async () => {
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEYS.user);

    if (!token) {
      clearAuthState();
      return;
    }

    try {
      const decodedToken = jwtDecode<{ exp: number }>(token);
      const currentTime = Date.now() / 1000;
      if (decodedToken.exp < currentTime) {
        clearAuthState();
        return;
      }

      localStorage.setItem(AUTH_STORAGE_KEYS.token, token);

      if (storedUser) {
        const userData = JSON.parse(storedUser) as User;
        setUser(userData);
        setIsAuthenticated(true);
        return;
      }

      const meResponse = await authService.getMe();
      const meUser = meResponse.data?.data;

      if (!meUser) {
        clearAuthState();
        return;
      }

      const normalizedUser = mapAuthServiceUser(meUser);
      localStorage.setItem(
        AUTH_STORAGE_KEYS.user,
        JSON.stringify(normalizedUser),
      );
      setUser(normalizedUser);
      setIsAuthenticated(true);
    } catch {
      clearAuthState();
    }
  }, [clearAuthState]);

  const executeApiCall = useCallback(
    async <T,>(
      request: () => Promise<{ data: T }>,
      fallbackErrorKey: string,
    ) => {
      try {
        const response = await request();
        return response.data;
      } catch (error) {
        throw new AppError(parseApiError(error, fallbackErrorKey, t));
      }
    },
    [t],
  );

  const handleLogoutSuccess = useCallback(() => {
    clearAuthState();
    toast.success(t("auth.logout.success"), {
      duration: 2000,
    });
  }, [clearAuthState, t]);

  const validateChangePasswordInput = (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new AppError(t("auth.error.changePassword.requiredFields"));
    }

    if (newPassword !== confirmPassword) {
      throw new AppError(t("auth.error.changePassword.passwordMismatch"));
    }
  };

  /**
   * Kiểm tra xem người dùng đã đăng nhập hay chưa khi khởi động app
   */
  useEffect(() => {
    const initializeAuth = async () => {
      await checkStoredAuth();
      setLoading(false);
      setIsLoading(false);
    };
    void initializeAuth();
  }, [checkStoredAuth]);

  /**
   * Đăng nhập
   * @param email - Email của người dùng
   * @param password - Mật khẩu của người dùng
   * @returns Promise<LoginResult>
   */
  const login = async (
    email: string,
    password: string,
  ): Promise<LoginResult> => {
    try {
      setLoading(true);

      const normalizedEmail = clearWhitespace(email).toLowerCase();
      const normalizedPassword = clearWhitespace(password);
      const isMockAdmin = MOCK_ADMIN_CREDENTIALS.some(
        (credential) =>
          credential.email.toLowerCase() === normalizedEmail &&
          credential.password === normalizedPassword,
      );

      if (isMockAdmin) {
        const mockToken = createMockJwtToken();
        const mockUser = createMockAdminUser(normalizedEmail);
        setAuthenticatedUser(mockUser, mockToken, "mock-refresh-token");

        return { success: true, user: mockUser };
      }

      const response = await authService.login(
        normalizedEmail,
        normalizedPassword,
      );

      if (response?.success && response?.data?.accessToken) {
        const {
          accessToken,
          refreshToken,
          user: authUser,
        } = response.data;

        if (!accessToken) {
          throw new AppError(t("auth.error.login.missingToken"));
        }

        const userInfo: User = mapAuthServiceUser(authUser);

        setAuthenticatedUser(userInfo, accessToken, refreshToken);

        return { success: true, user: userInfo };
      }

      throw new AppError(t("auth.error.login.invalidResponse"));
    } catch (error: unknown) {
      throw new AppError(
        parseApiError(error, "auth.error.login.invalidCredentials", t),
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Đăng xuất
   * @returns Promise<void>
   */
  const logout = useCallback(async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      await authService.logout();
      handleLogoutSuccess();
    } catch (error) {
      handleLogoutSuccess();
    }
  }, [handleLogoutSuccess]);

  /**
   * Đăng ký
   * @param name - Tên của người dùng
   * @param email - Email của người dùng
   * @param password - Mật khẩu của người dùng
   * @returns Promise<AuthResponse>
   */
  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await authService.register({ name, email, password });
      if (response.data && response.data.success) {
        return response.data;
      }
      throw new AppError(
        response.data.message || t("auth.error.register.default"),
      );
    } catch (error: unknown) {
      throw new AppError(parseApiError(error, "auth.error.register.default", t));
    }
  };

  /**
   * Xác thực OTP
   * @param email - Email của người dùng
   * @param otp - OTP của người dùng
   * @returns Promise<AuthResponse>
   */
  const verifyOTP = async (email: string, otp: string) => {
    return executeApiCall(
      () => authService.verifyOtp({ email, otp }),
      "auth.error.otp.default",
    );
  };

  /**
   * Đặt lại mật khẩu
   * @param token - Token của người dùng
   * @param password - Mật khẩu mới
   * @param confirmPassword - Xác nhận mật khẩu mới
   * @returns Promise<AuthResponse>
   */
  const resetPassword = async (
    token: string,
    password: string,
    confirmPassword: string,
  ) => {
    return executeApiCall(
      () => authService.resetPassword(token, password, confirmPassword),
      "auth.error.resetPassword.default",
    );
  };

  /**
   * Đổi mật khẩu
   * @param currentPassword - Mật khẩu hiện tại
   * @param newPassword - Mật khẩu mới
   * @param confirmPassword - Xác nhận mật khẩu mới
   * @returns Promise<AuthResponse>
   */
  const changePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => {
    validateChangePasswordInput(currentPassword, newPassword, confirmPassword);
    return executeApiCall(
      () =>
        authService.changePassword({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      "auth.error.changePassword.default",
    );
  };

  /**
   * Lấy danh sách sessions
   * @returns Promise<AuthResponse<SessionInfo[]>>
   */
  const getSessions = async () => {
    return executeApiCall(
      () => authService.getSessions(),
      "auth.error.getSessions.default",
    );
  };

  /**
   * Đăng xuất session cụ thể
   * @param sessionId - ID của session cụ thể
   * @returns Promise<AuthResponse>
   */
  const logoutSession = async (sessionId: string) => {
    return executeApiCall(
      () => authService.logoutSession(sessionId),
      "auth.error.logoutSession.default",
    );
  };

  /**
   * Đăng xuất tất cả sessions khác
   * @returns Promise<AuthResponse>
   */
  const logoutAllOtherSessions = async () => {
    return executeApiCall(
      () => authService.logoutAllOtherSessions(),
      "auth.error.logoutAllOtherSessions.default",
    );
  };

  /**
   * Đăng xuất tất cả sessions
   * @returns Promise<AuthResponse>
   */
  const logoutAll = async () => {
    try {
      const response = await authService.logoutAll();
      clearAuthState();
      return response.data;
    } catch (error: unknown) {
      throw new AppError(parseApiError(error, "auth.error.logoutAll.default", t));
    }
  };

  const value: AuthContextType = {
    isAuthenticated,
    isAdmin: user?.role === "admin",
    user,
    loading,
    login,
    logout,
    register,
    verifyOTP,
    resetPassword,
    changePassword,
    getSessions,
    logoutSession,
    logoutAllOtherSessions,
    logoutAll,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const { t } = useTranslation();
  const context = useContext(AuthContext);
  if (!context) {
    throw new AppError(t("auth.error.contextMissing"));
  }
  return context;
};
