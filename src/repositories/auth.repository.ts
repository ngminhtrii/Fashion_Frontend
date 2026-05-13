import { axiosInstance, axiosInstanceAuth } from "../utils/axiosIntance";
import { ChangePasswordRequest } from "../models/request/change-password-request.model";
import { ForgotPasswordRequest } from "../models/request/forgot-password-request.model";
import { LoginRequest } from "../models/request/login-request.model";
import { OtpVerificationRequest } from "../models/request/otp-verification-request.model";
import { RegisterRequest } from "../models/request/register-request.model";
import { ResetPasswordRequest } from "../models/request/reset-password-request.model";
import { UpdateProfileRequest } from "../models/request/update-profile-request.model";
import { AuthResponse } from "../models/response/auth-response.model";
import { LoginPayload } from "../models/response/login-payload-response.model";
import { SessionInfo } from "../models/response/session-info-response.model";
import { User } from "../models/response/user-response.model";

export type { ChangePasswordRequest } from "../models/request/change-password-request.model";
export type { ForgotPasswordRequest } from "../models/request/forgot-password-request.model";
export type { LoginRequest } from "../models/request/login-request.model";
export type { OtpVerificationRequest } from "../models/request/otp-verification-request.model";
export type { RegisterRequest } from "../models/request/register-request.model";
export type { ResetPasswordRequest } from "../models/request/reset-password-request.model";
export type { UpdateProfileRequest } from "../models/request/update-profile-request.model";
export type { AuthResponse } from "../models/response/auth-response.model";
export type { DeviceInfo } from "../models/response/device-info-response.model";
export type { LoginPayload } from "../models/response/login-payload-response.model";
export type { LoginResponse } from "../models/response/login-response.model";
export type { SessionInfo } from "../models/response/session-info-response.model";
export type { User } from "../models/response/user-response.model";

const authService = {
  // Đăng nhập - Cập nhật signature để phù hợp với useAuth
  login: async (email: string, password: string) => {
    const payload: LoginRequest = { email, password };
    const response = await axiosInstance.post<AuthResponse<LoginPayload>>(
      "/api/v1/auth/login",
      payload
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
    const payload: ResetPasswordRequest = {
      resetToken,
      password,
      confirmPassword,
    };
    return axiosInstance.post<AuthResponse>("/api/v1/auth/reset-password", payload);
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
