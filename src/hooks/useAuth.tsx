import React, {
  createContext,
  ReactNode,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { toast } from "react-hot-toast";
import authService, {
  AuthResponse,
  SessionInfo,
} from "../services/AuthService";
import { jwtDecode } from "jwt-decode";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  isEmailVerified?: boolean;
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

const TRANSLATIONS_EN = {
  "auth.error.login.default": "Login failed",
  "auth.error.login.invalidCredentials":
    "Login failed: Please check your credentials",
  "auth.error.login.missingToken":
    "Login failed: Missing access token in response",
  "auth.error.login.invalidResponse": "Login failed: Invalid response",
  "auth.error.register.default": "Registration failed",
  "auth.error.changePassword.requiredFields": "Please fill in all fields",
  "auth.error.changePassword.passwordMismatch":
    "Password confirmation does not match",
  "auth.error.contextMissing": "useAuth must be used within an AuthProvider",
  "auth.error.otp.default": "OTP verification failed",
  "auth.error.resetPassword.default": "Password reset failed",
  "auth.error.changePassword.default": "Password change failed",
  "auth.error.getSessions.default": "Failed to load sessions",
  "auth.error.logoutSession.default": "Failed to logout session",
  "auth.error.logoutAllOtherSessions.default":
    "Failed to logout other sessions",
  "auth.error.logoutAll.default": "Failed to logout all sessions",
  "auth.logout.success": "Logged out successfully!",
} as const;

type TranslationKey = keyof typeof TRANSLATIONS_EN;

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

const translate = (key: TranslationKey): string => TRANSLATIONS_EN[key];

const parseApiError = (
  error: unknown,
  fallbackKey: TranslationKey,
): string => {
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as {
      response: {
        data?: { message?: string; errors?: Array<{ msg: string }> };
      };
    };

    return (
      axiosError.response.data?.message ||
      axiosError.response.data?.errors?.[0]?.msg ||
      translate(fallbackKey)
    );
  }

  if (error && typeof error === "object" && "request" in error) {
    return translate(fallbackKey);
  }

  if (error instanceof Error) {
    return error.message;
  }

  return translate(fallbackKey);
};

const createMockAdminUser = (normalizedEmail: string): User => ({
  _id: "mock-admin-id",
  name: "Admin Mock",
  email:
    normalizedEmail === "admin" ? "admin@fashionstore.vn" : normalizedEmail,
  role: "admin",
  avatar: "",
  isEmailVerified: true,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const t = useCallback((key: TranslationKey) => translate(key), []);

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

  const checkStoredAuth = useCallback(() => {
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.token);
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEYS.user);

    if (!token || !storedUser) {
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

      const userData = JSON.parse(storedUser) as User;
      setUser(userData);
      setIsAuthenticated(true);
    } catch {
      clearAuthState();
    }
  }, [clearAuthState]);

  const executeApiCall = useCallback(
    async <T,>(
      request: () => Promise<{ data: T }>,
      fallbackErrorKey: TranslationKey,
    ) => {
      try {
        const response = await request();
        return response.data;
      } catch (error) {
        throw new Error(parseApiError(error, fallbackErrorKey));
      }
    },
    [],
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
      throw new Error(t("auth.error.changePassword.requiredFields"));
    }

    if (newPassword !== confirmPassword) {
      throw new Error(t("auth.error.changePassword.passwordMismatch"));
    }
  };

  /**
   * Kiểm tra xem người dùng đã đăng nhập hay chưa khi khởi động app
   */
  useEffect(() => {
    const initializeAuth = () => {
      checkStoredAuth();
      setLoading(false);
      setIsLoading(false);
    };
    initializeAuth();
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

      const normalizedEmail = email.trim().toLowerCase();
      const isMockAdmin = MOCK_ADMIN_CREDENTIALS.some(
        (credential) =>
          credential.email.toLowerCase() === normalizedEmail &&
          credential.password === password,
      );

      if (isMockAdmin) {
        const mockToken = createMockJwtToken();
        const mockUser = createMockAdminUser(normalizedEmail);
        setAuthenticatedUser(mockUser, mockToken, "mock-refresh-token");

        return { success: true, user: mockUser };
      }

      const response = await authService.login(email, password);

      if (response && response.token) {
        const {
          token,
          refreshToken,
          _id,
          name,
          email: userEmail,
          role,
          avatar,
          isVerified,
        } = response;

        if (!token) {
          throw new Error(t("auth.error.login.missingToken"));
        }

        const userInfo: User = {
          _id,
          name,
          email: userEmail,
          role,
          avatar,
          isEmailVerified: isVerified,
        };

        setAuthenticatedUser(userInfo, token, refreshToken);

        return { success: true, user: userInfo };
      }

      throw new Error(t("auth.error.login.invalidResponse"));
    } catch (error: unknown) {
      throw new Error(
        parseApiError(error, "auth.error.login.invalidCredentials"),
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
      console.error("Logout error:", error);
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
      throw new Error(
        response.data.message || t("auth.error.register.default"),
      );
    } catch (error: unknown) {
      throw new Error(parseApiError(error, "auth.error.register.default"));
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
      throw new Error(parseApiError(error, "auth.error.logoutAll.default"));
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
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(translate("auth.error.contextMissing"));
  }
  return context;
};
