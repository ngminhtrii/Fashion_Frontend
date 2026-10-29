import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { toast } from "react-hot-toast";
import { clearWhitespace } from "../../../utils/string";

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);

      const email = clearWhitespace(loginEmail);
      const password = clearWhitespace(loginPassword);

      if (!email || !password) {
        toast.error("Vui lòng nhập đầy đủ email và mật khẩu!");
        return;
      }

      const result = await login(email, password);

      toast.success("Đăng nhập thành công!");

      const urlParams = new URLSearchParams(window.location.search);
      const redirectParam =
        urlParams.get("redirect") || urlParams.get("returnUrl");
      const rolePath =
        result.user.role === "shipper"
          ? "/shipper/dashboard"
          : result.user.role === "admin"
            ? "/admin/dashboard"
            : "/";
      const defaultPath = rolePath;

      const finalPath =
        redirectParam &&
        redirectParam.startsWith("/") &&
        !redirectParam.startsWith("//")
          ? redirectParam
          : defaultPath;

      navigate(finalPath);
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          data?: { errors?: Array<{ msg: string }>; message?: string };
        };
        message?: string;
        code?: string;
      };

      let errorMessage = "Đăng nhập thất bại!";

      if (
        axiosError.response?.data?.errors &&
        axiosError.response.data.errors.length > 0
      ) {
        errorMessage = axiosError.response.data.errors[0].msg;
      } else if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      } else if (axiosError.message) {
        if (
          axiosError.message.includes("Network AppError") ||
          axiosError.code === "ERR_NETWORK"
        ) {
          errorMessage =
            "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng!";
        } else if (axiosError.message.includes("404")) {
          errorMessage = "API đăng nhập không tồn tại. Vui lòng liên hệ admin!";
        } else {
          errorMessage = axiosError.message;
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
        <div className="w-full flex flex-col items-center justify-center">
          <h2 className="text-2xl mb-4 w-full text-center">ĐĂNG NHẬP</h2>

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
