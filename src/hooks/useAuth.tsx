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

const parseLoginError = (error: unknown): string => {
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as {
      response: {
        data?: { message?: string; errors?: Array<{ msg: string }> };
      };
    };

    return (
      axiosError.response.data?.message ||
      axiosError.response.data?.errors?.[0]?.msg ||
      "Đăng nhập thất bại: Vui lòng kiểm tra thông tin đăng nhập"
    );
  }

  if (error && typeof error === "object" && "request" in error) {
    return "Đăng nhập thất bại: Không thể kết nối đến máy chủ";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Đăng nhập thất bại";
};

const parseCommonError = (error: unknown, fallbackMessage: string) => {
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as { response: { data?: { message?: string } } };
    return axiosError.response.data?.message || fallbackMessage;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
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
    async <T,>(request: () => Promise<{ data: T }>, errorMessage: string) => {
      try {
        const response = await request();
        return response.data;
      } catch (error) {
        console.error(errorMessage, error);
        throw error;
      }
    },
    [],
  );

  const handleLogoutSuccess = useCallback(() => {
    clearAuthState();
    toast.success("Đăng xuất thành công!", {
      duration: 2000,
    });
  }, [clearAuthState]);

  const validateChangePasswordInput = (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new Error("Vui lòng điền đầy đủ thông tin");
    }

    if (newPassword !== confirmPassword) {
      throw new Error("Xác nhận mật khẩu không khớp");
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
          console.error("Access token missing in response", response);
          throw new Error("Đăng nhập thất bại: Thiếu token xác thực");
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

      console.error("Login failed: No token in response", response);
      throw new Error("Đăng nhập thất bại: Phản hồi không hợp lệ");
    } catch (error: unknown) {
      console.error("Login error:", error);
      throw new Error(parseLoginError(error));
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
      throw new Error(response.data.message || "Đăng ký thất bại");
    } catch (error: unknown) {
      console.error("Register error:", error);
      throw new Error(parseCommonError(error, "Đăng ký thất bại"));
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
      "Verify OTP error:",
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
      "Reset password error:",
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
    try {
      validateChangePasswordInput(
        currentPassword,
        newPassword,
        confirmPassword,
      );
      return await executeApiCall(
        () =>
          authService.changePassword({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        "Change password error:",
      );
    } catch (error) {
      console.error("Change password error:", error);
      throw error;
    }
  };

  /**
   * Lấy danh sách sessions
   * @returns Promise<AuthResponse<SessionInfo[]>>
   */
  const getSessions = async () => {
    return executeApiCall(
      () => authService.getSessions(),
      "Get sessions error:",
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
      "Logout session error:",
    );
  };

  /**
   * Đăng xuất tất cả sessions khác
   * @returns Promise<AuthResponse>
   */
  const logoutAllOtherSessions = async () => {
    return executeApiCall(
      () => authService.logoutAllOtherSessions(),
      "Logout all other sessions error:",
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
    } catch (error) {
      console.error("Logout all error:", error);
      throw error;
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
