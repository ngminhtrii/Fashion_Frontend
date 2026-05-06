import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";

// Request interfaces
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface OtpVerificationRequest {
  email: string;
  otp: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Response interfaces
export interface AuthResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginResponse {
  _id?: string;
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isVerified: boolean;
  avatar?: string;
  avatarUrl?: string | null;
  isActive?: boolean;
  token?: string;
  refreshToken?: string;
}

export interface DeviceInfo {
  type?: string;
  model?: string;
  vendor?: string;
  browser?: {
    name?: string;
    version?: string;
  };
  os?: {
    name?: string;
    version?: string;
  };
}

export interface SessionInfo {
  _id?: string;
  id: string;
  userAgent: string;
  ip: string | null;
  device?: DeviceInfo;
  browserName?: string | null;
  osName?: string | null;
  lastActive: string;
  isActive?: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  isVerified: boolean;
  isActive?: boolean;
  avatarUrl?: string | null;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}

export interface LoginPayload {
  accessToken: string;
  refreshToken: string;
  user: User;
}

const authService = {
  // Đăng nhập - Cập nhật signature để phù hợp với useAuth
  login: async (email: string, password: string) => {
    const response = await axiosInstance.post<AuthResponse<LoginPayload>>(
      "/api/v1/auth/login",
      {
        email,
        password,
      }
    );
    return response.data;
  },

  // Đăng ký
  register: async (data: RegisterRequest) => {
    const response = await axiosInstance.post<AuthResponse>(
      "/api/v1/auth/register",
      data
    );
    return response;
  },

  // Đăng xuất
  logout: async () => {
    return axiosInstanceAuth.delete("/api/v1/auth/logout");
  },

  // Xác thực OTP
  verifyOtp: async (data: OtpVerificationRequest) => {
    return axiosInstance.post<AuthResponse>("/api/v1/auth/verify-otp", data);
  },

  // Quên mật khẩu
  forgotPassword: async (data: ForgotPasswordRequest) => {
    return axiosInstance.post<AuthResponse>(
      "/api/v1/auth/forgot-password",
      data
    );
  },

  // Reset mật khẩu - cập nhật signature phù hợp với useAuth
  resetPassword: async (
    resetToken: string,
    password: string,
    confirmPassword: string
  ) => {
    return axiosInstance.post<AuthResponse>("/api/v1/auth/reset-password", {
      resetToken,
      password,
      confirmPassword,
    });
  },

  // Thêm mới: đổi mật khẩu (cho người dùng đã đăng nhập)
  changePassword: async (data: ChangePasswordRequest) => {
    return axiosInstanceAuth.post<AuthResponse>(
      "/api/v1/auth/change-password",
      data
    );
  },

  // Refresh token (backend lấy từ cookie)
  refreshToken: async () => {
    const response = await axiosInstance.post<AuthResponse<{ accessToken: string }>>(
      "/api/v1/auth/refresh-token"
    );
    return response;
  },

  // Lấy thông tin user hiện tại
  getMe: async () => {
    return axiosInstanceAuth.get<AuthResponse<User>>("/api/v1/auth/me");
  },

  updateMe: async (data: UpdateProfileRequest) => {
    return axiosInstanceAuth.patch<AuthResponse<User>>("/api/v1/auth/me", data);
  },

  deleteMe: async () => {
    return axiosInstanceAuth.delete<AuthResponse>("/api/v1/auth/me");
  },

  // Lấy danh sách session
  getSessions: async () => {
    return axiosInstanceAuth.get<AuthResponse<SessionInfo[]>>(
      "/api/v1/auth/sessions"
    );
  },

  // Đăng xuất session cụ thể
  logoutSession: async (sessionId: string) => {
    return axiosInstanceAuth.delete(`/api/v1/auth/sessions/${sessionId}`);
  },

  logoutAllOtherSessions: async () => {
    return axiosInstanceAuth.delete("/api/v1/auth/sessions");
  },

  logoutAll: async () => {
    return axiosInstanceAuth.delete("/api/v1/auth/logout-all");
  },
};

export default authService;
