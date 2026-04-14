import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-hot-toast";
// @ts-expect-error - Font import doesn't have TypeScript types
import "@fontsource/lobster";

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);

      // Validate input
      if (!loginEmail.trim() || !loginPassword.trim()) {
        toast.error("Vui lòng nhập đầy đủ email và mật khẩu!");
        return;
      }

      const response = await login(loginEmail.trim(), loginPassword);

      toast.success("Đăng nhập thành công!");

      if (response.user?.role === "admin") {
        navigate("/admin");
      } else {
        const urlParams = new URLSearchParams(window.location.search);
        const redirectTo = urlParams.get("redirect") || "/";
        navigate(redirectTo);
      }
    } catch (error: any) {
      console.error("🚨 Đăng nhập thất bại:", error);

      // Hiển thị thông báo lỗi từ backend
      let errorMessage = "Đăng nhập thất bại!";

      // Trường hợp lỗi validation từ backend
      if (
        error.response?.data?.errors &&
        error.response.data.errors.length > 0
      ) {
        // Lấy thông báo lỗi đầu tiên
        errorMessage = error.response.data.errors[0].msg;
      }
      // Trường hợp lỗi thông thường
      else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      // Trường hợp lỗi network hoặc khác
      else if (error.message) {
        if (
          error.message.includes("Network Error") ||
          error.code === "ERR_NETWORK"
        ) {
          errorMessage =
            "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng!";
        } else if (error.message.includes("404")) {
          errorMessage = "API đăng nhập không tồn tại. Vui lòng liên hệ admin!";
        } else {
          errorMessage = error.message;
        }
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-4">
      <div className="w-full max-w-xl mx-auto">
        {/* ĐĂNG NHẬP */}
        <div className="w-full flex flex-col items-center justify-center">
          <h2 className="text-2xl mb-4 w-full text-center">ĐĂNG NHẬP</h2>

          {/* Email */}
          <div className="w-full sm:w-3/4 mb-4">
            <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
              Email
            </label>
            <input
              type="email"
              className="border border-black rounded-md p-2 w-full"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
            />
          </div>

          {/* Mật khẩu */}
          <div className="w-full sm:w-3/4 mb-4">
            <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
              Mật khẩu
            </label>
            <input
              type="password"
              className="border border-black rounded-md p-2 w-full"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full sm:w-3/4 mb-1 gap-3">
            <button
              className="bg-black text-white px-4 py-2 rounded-md w-full sm:w-[40%]"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
            <button
              className="text-black text-base sm:ml-2 text-left sm:text-right"
              onClick={() => navigate("/forgotpassword")}
            >
              Quên mật khẩu ?
            </button>
          </div>
          <div className="w-full sm:w-3/4 mt-4 text-center">
            <button
              className="text-sm text-black underline"
              onClick={() => navigate("/register")}
            >
              Chưa có tài khoản? Đăng ký ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
