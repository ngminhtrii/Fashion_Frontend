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

const AUTHENTICATION = "/api/v1/auth";

const authService = {
  /**
   * Đăng nhập
   * @param email - Email của người dùng
   * @param password - Mật khẩu của người dùng
   * @returns AuthResponse
   */
  login: async (email: string, password: string) => {
    const payload: LoginRequest = { email, password };
    const response = await axiosInstance.post<AuthResponse<LoginPayload>>(
      `${AUTHENTICATION}/login`,
      payload,
    );
    return response.data;
  },

  /**
   * Đăng ký
   * @param data - Dữ liệu đăng ký
   * @returns AuthResponse
   */
  register: async (data: RegisterRequest) => {
    const response = await axiosInstance.post<AuthResponse>(
      `${AUTHENTICATION}/register`,
      data,
    );
    return response;
  },

  /**
   * Đăng xuất
   * @returns AuthResponse
   */
  logout: async () => {
    return axiosInstanceAuth.delete(`${AUTHENTICATION}/logout`);
  },

  /**
   * Xác thực OTP
   * @param data - Dữ liệu xác thực OTP
   * @returns AuthResponse
   */
  verifyOtp: async (data: OtpVerificationRequest) => {
    return axiosInstance.post<AuthResponse>(
      `${AUTHENTICATION}/verify-otp`,
      data,
    );
  },

  /**
   * Quên mật khẩu
   * @param data - Dữ liệu quên mật khẩu
   * @returns AuthResponse
   */
  forgotPassword: async (data: ForgotPasswordRequest) => {
    return axiosInstance.post<AuthResponse>(
      `${AUTHENTICATION}/forgot-password`,
      data,
    );
  },

  /**
   * Reset mật khẩu
   * @param resetToken - Token reset mật khẩu
   * @param password - Mật khẩu mới
   * @param confirmPassword - Xác nhận mật khẩu mới
   * @returns AuthResponse
   */
  resetPassword: async (
    resetToken: string,
    password: string,
    confirmPassword: string,
  ) => {
    const payload: ResetPasswordRequest = {
      resetToken,
      password,
      confirmPassword,
    };
    return axiosInstance.post<AuthResponse>(
      `${AUTHENTICATION}/reset-password`,
      payload,
    );
  },

  /**
   * Đổi mật khẩu (cho người dùng đã đăng nhập)
   * @param data - Dữ liệu đổi mật khẩu
   * @returns AuthResponse
   */
  changePassword: async (data: ChangePasswordRequest) => {
    return axiosInstanceAuth.post<AuthResponse>(
      `${AUTHENTICATION}/change-password`,
      data,
    );
  },

  /**
   * Lấy token mới
   * @param refreshToken - Token refresh
   * @returns AuthResponse
   */
  refreshToken: async (refreshToken?: string) => {
    const body =
      refreshToken !== undefined && refreshToken !== "" ? { refreshToken } : {};
    const response = await axiosInstance.post<
      AuthResponse<{ accessToken: string }>
    >(`${AUTHENTICATION}/refresh-token`, body);
    return response;
  },

  /**
   * Lấy thông tin user
   * @returns AuthResponse
   */
  getMe: async () => {
    return axiosInstanceAuth.get<AuthResponse<User>>(`${AUTHENTICATION}/me`);
  },

  /**
   * Cập nhật thông tin user
   * @param data - Dữ liệu cập nhật thông tin user
   * @returns AuthResponse
   */
  updateMe: async (data: UpdateProfileRequest) => {
    return axiosInstanceAuth.patch<AuthResponse<User>>(
      `${AUTHENTICATION}/me`,
      data,
    );
  },

  /**
   * Xóa user
   * @returns AuthResponse
   */
  deleteMe: async () => {
    return axiosInstanceAuth.delete<AuthResponse>(`${AUTHENTICATION}/me`);
  },

  /**
   * Lấy danh sách sessions
   * @returns AuthResponse
   */
  getSessions: async () => {
    return axiosInstanceAuth.get<AuthResponse<SessionInfo[]>>(
      `${AUTHENTICATION}/sessions`,
    );
  },

  /**
   * Đăng xuất session
   * @param sessionId - ID của session
   * @returns AuthResponse
   */
  logoutSession: async (sessionId: string) => {
    return axiosInstanceAuth.delete(`${AUTHENTICATION}/sessions/${sessionId}`);
  },

  /**
   * Đăng xuất tất cả sessions ngoại trừ session hiện tại
   * @returns AuthResponse
   */
  logoutAllOtherSessions: async () => {
    return axiosInstanceAuth.delete(`${AUTHENTICATION}/sessions`);
  },

  /**
   * Đăng xuất tất cả sessions
   * @returns AuthResponse
   */
  logoutAll: async () => {
    return axiosInstanceAuth.delete(`${AUTHENTICATION}/logout-all`);
  },
};

export default authService;

/**
 * Đăng ký user
 * @param name - Tên của người dùng
 * @param email - Email của người dùng
 * @param password - Mật khẩu của người dùng
 * @returns AuthResponse
 */
export const registerUser = async (
  name: string,
  email: string,
  password: string,
) => {
  const response = await authService.register({ name, email, password });
  return response.data;
};
