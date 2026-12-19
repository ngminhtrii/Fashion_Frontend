import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import authService from "../../../repositories/auth.repository";

export const PASSWORD_RESET_EMAIL_KEY = "passwordResetEmail";

const readApiMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | {
          message?: string;
          errors?: Array<{ message?: string; msg?: string }>;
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
  return fallback;
};

const ForgotPasswordForm = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isHuman, setIsHuman] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; captcha?: string }>(
    {},
  );

  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const validateForm = () => {
    const newErrors: { email?: string; captcha?: string } = {};
    let isValid = true;
    const trimmed = email.trim();

    if (!trimmed) {
      newErrors.email = "Vui lòng cung cấp email";
      isValid = false;
    } else if (!isValidEmail(trimmed)) {
      newErrors.email = "Email không hợp lệ";
      isValid = false;
    }

    if (!isHuman) {
      newErrors.captcha = "Vui lòng xác nhận bạn không phải là người máy";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleForgotPassword = async () => {
    if (!validateForm()) {
      return;
    }

    const trimmedEmail = email.trim();
    setLoading(true);
    try {
      const response = await authService.forgotPassword({
        email: trimmedEmail,
      });
      const message =
        response.data.message ||
        "Mã OTP đặt lại mật khẩu đã được gửi đến email";

      sessionStorage.setItem(PASSWORD_RESET_EMAIL_KEY, trimmedEmail);
      toast.success(message);
      navigate("/reset-password", { state: { email: trimmedEmail } });
    } catch (error: unknown) {
      const errorMessage = readApiMessage(
        error,
        "Không thể gửi yêu cầu đặt lại mật khẩu",
      );
      setErrors((current) => ({ ...current, email: errorMessage }));
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[100%] flex items-center justify-center h-screen bg-white">
      <div className="w-full max-w-md p-8 bg-white rounded-lg flex flex-col items-center justify-center h-auto">
        <h2 className="text-2xl mb-2 text-center">LẤY LẠI MẬT KHẨU</h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          Nhập email đã đăng ký. Hệ thống sẽ gửi mã OTP để bạn tự đặt mật khẩu
          mới.
        </p>

        <div className="w-full mb-4">
          <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
            Email
          </label>
          <input
            type="email"
            className={`border ${
              errors.email ? "border-red-500" : "border-black"
            } rounded-md p-2 w-full`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            disabled={loading}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        <div className="w-full mb-2 flex items-center border border-black rounded-md p-2 bg-gray-100 justify-start">
          <input
            type="checkbox"
            id="notRobot"
            className="mr-2"
            checked={isHuman}
            onChange={(e) => {
              setIsHuman(e.target.checked);
              if (errors.captcha) setErrors({ ...errors, captcha: undefined });
            }}
            disabled={loading}
          />
          <label
            htmlFor="notRobot"
            className="text-base text-gray-500 font-light"
          >
            Tôi không phải là người máy
          </label>
        </div>

        {errors.captcha && (
          <div className="w-full mb-4">
            <p className="text-red-500 text-sm">{errors.captcha}</p>
          </div>
        )}

        <div className="flex items-center justify-between w-full mt-6 gap-4">
          <button
            className="bg-black text-white px-4 py-2 rounded-md flex-1 transition-all duration-300 hover:bg-opacity-90 hover:shadow-lg disabled:opacity-50"
            onClick={handleForgotPassword}
            disabled={loading}
          >
            {loading ? "Đang xử lý..." : "Lấy lại mật khẩu"}
          </button>
          <button
            className="text-black text-base transition-all duration-300 hover:text-gray-600"
            onClick={() => navigate("/login")}
            disabled={loading}
          >
            Đăng nhập
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
