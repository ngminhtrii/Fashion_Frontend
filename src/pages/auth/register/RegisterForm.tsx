import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { register as registerUser } from "../../../repositories/authentication.repository";

const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    try {
      const response = await registerUser(
        registerName,
        registerEmail,
        registerPassword
      );

      console.log("Phản hồi từ API:", response);
      toast.success("Đăng ký thành công! Vui lòng kiểm tra email để xác thực.");
      navigate("/otp-verification", {
        state: { email: registerEmail },
      });
    } catch (error: any) {
      let errorMessage = "Đăng ký thất bại!";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      console.error("🚨 Đăng ký thất bại:", errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="w-3/4 mb-4 mx-auto">
        <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
          Tên người dùng
        </label>
        <input
          type="text"
          className="border border-black rounded-md p-2 w-full"
          value={registerName}
          onChange={(e) => setRegisterName(e.target.value)}
        />
      </div>

      <div className="w-3/4 mb-4 mx-auto">
        <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
          Email
        </label>
        <input
          type="email"
          className="border border-black rounded-md p-2 w-full"
          value={registerEmail}
          onChange={(e) => setRegisterEmail(e.target.value)}
        />
      </div>

      <div className="w-3/4 mb-4 mx-auto">
        <label className="block text-left mb-1 text-base text-gray-500 font-light pl-2">
          Mật khẩu
        </label>
        <input
          type="password"
          className="border border-black rounded-md p-2 w-full"
          value={registerPassword}
          onChange={(e) => setRegisterPassword(e.target.value)}
        />
      </div>

      <div className="w-3/4 mx-auto">
        <button
          className="bg-black text-white px-4 py-2 rounded-md w-[40%]"
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? "Đang xử lý..." : "Đăng ký"}
        </button>
      </div>
      <button
        className="w-full mt-4 text-sm text-black underline"
        onClick={() => navigate("/login")}
        type="button"
      >
        Đã có tài khoản? Đăng nhập
      </button>
    </div>
  );
};

export default RegisterForm;
