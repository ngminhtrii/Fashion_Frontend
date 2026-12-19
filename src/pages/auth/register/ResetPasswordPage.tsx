import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import axios from "axios";
import { FiArrowLeft, FiEye, FiEyeOff } from "react-icons/fi";
import authService from "../../../repositories/auth.repository";
import { PASSWORD_RESET_EMAIL_KEY } from "../forgotpassword/ForgotPasswordForm";

const readApiMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | {
          message?: string;
          errors?: Array<{ message?: string; msg?: string; field?: string }>;
        }
      | undefined;
    if (data?.message && data.message !== "Dữ liệu không hợp lệ") {
      return data.message;
    }
    return (
      data?.errors?.[0]?.message ||
      data?.errors?.[0]?.msg ||
      data?.message ||
      fallback
    );
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const stateEmail =
    typeof (location.state as { email?: string } | null)?.email === "string"
      ? (location.state as { email: string }).email
      : "";
  const storedEmail = sessionStorage.getItem(PASSWORD_RESET_EMAIL_KEY) || "";

  const [email, setEmail] = useState(stateEmail || storedEmail);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (field: string) => {
    if (!errors[field]) return;
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      next.email = "Vui lòng nhập email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = "Email không hợp lệ";
    }

    if (!otp.trim()) {
      next.otp = "Vui lòng nhập mã OTP";
    } else if (!/^\d{6}$/.test(otp.trim())) {
      next.otp = "Mã OTP phải có đúng 6 chữ số";
    }

    if (!password) {
      next.password = "Vui lòng nhập mật khẩu mới";
    } else if (password.length < 8) {
      next.password = "Mật khẩu phải có ít nhất 8 ký tự";
    } else if (password.length > 100) {
      next.password = "Mật khẩu tối đa 100 ký tự";
    }

    if (!confirmPassword) {
      next.confirmPassword = "Vui lòng xác nhận mật khẩu";
    } else if (password !== confirmPassword) {
      next.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authService.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        password,
        confirmPassword,
      });
      sessionStorage.removeItem(PASSWORD_RESET_EMAIL_KEY);
      toast.success(response.data.message || "Đặt lại mật khẩu thành công");
      navigate("/login");
    } catch (error: unknown) {
      const message = readApiMessage(error, "Đặt lại mật khẩu thất bại");
      if (message.toLowerCase().includes("otp")) {
        setErrors((current) => ({ ...current, otp: message }));
      } else if (message.toLowerCase().includes("email")) {
        setErrors((current) => ({ ...current, email: message }));
      } else if (message.toLowerCase().includes("mật khẩu")) {
        setErrors((current) => ({ ...current, password: message }));
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrors((current) => ({
        ...current,
        email: "Vui lòng nhập email hợp lệ để gửi lại mã",
      }));
      return;
    }

    setResending(true);
    try {
      const response = await authService.forgotPassword({
        email: trimmedEmail,
      });
      sessionStorage.setItem(PASSWORD_RESET_EMAIL_KEY, trimmedEmail);
      toast.success(
        response.data.message || "Mã OTP mới đã được gửi đến email",
      );
    } catch (error: unknown) {
      const message = readApiMessage(error, "Không gửi lại được mã OTP");
      if (message.toLowerCase().includes("email")) {
        setErrors((current) => ({ ...current, email: message }));
      }
      toast.error(message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <h2 className="text-2xl mb-2 text-center">ĐẶT LẠI MẬT KHẨU</h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          Nhập mã OTP trong email và mật khẩu mới. Mã có hiệu lực 15 phút.
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
              Email
            </label>
            <input
              type="email"
              className={`border ${
                errors.email ? "border-red-500" : "border-black"
              } rounded-md p-2 w-full`}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              disabled={loading}
            />
            {errors.email ? (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            ) : null}
          </div>

          <div>
            <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
              Mã OTP
            </label>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              className={`border ${
                errors.otp ? "border-red-500" : "border-black"
              } rounded-md p-2 w-full tracking-[0.3em]`}
              value={otp}
              placeholder="6 chữ số"
              onChange={(event) => {
                const value = event.target.value.replace(/\D/g, "").slice(0, 6);
                setOtp(value);
                clearError("otp");
              }}
              disabled={loading}
            />
            {errors.otp ? (
              <p className="text-red-500 text-sm mt-1">{errors.otp}</p>
            ) : null}
          </div>

          <div>
            <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className={`border ${
                  errors.password ? "border-red-500" : "border-black"
                } rounded-md p-2 pr-16 w-full`}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError("password");
                }}
                disabled={loading}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-3 text-sm text-gray-500"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password ? (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            ) : (
              <p className="text-xs text-gray-500 mt-1">Ít nhất 8 ký tự</p>
            )}
          </div>

          <div>
            <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                className={`border ${
                  errors.confirmPassword ? "border-red-500" : "border-black"
                } rounded-md p-2 pr-16 w-full`}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearError("confirmPassword");
                }}
                disabled={loading}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-3 text-sm text-gray-500"
                onClick={() => setShowConfirmPassword((current) => !current)}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.confirmPassword ? (
              <p className="text-red-500 text-sm mt-1">
                {errors.confirmPassword}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={loading || resending}
            className="bg-black text-white px-4 py-2 rounded-md w-full disabled:opacity-50"
          >
            {loading ? "Đang đặt lại..." : "Đặt lại mật khẩu"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            className="text-gray-700 underline-offset-2 hover:underline disabled:opacity-50"
            onClick={() => void handleResend()}
            disabled={loading || resending}
          >
            {resending ? "Đang gửi lại..." : "Gửi lại mã OTP"}
          </button>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-gray-700 hover:text-black"
          >
            <FiArrowLeft />
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
