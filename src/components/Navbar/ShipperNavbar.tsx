import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AiOutlineHome, AiOutlineLogout, AiOutlineMenu } from "react-icons/ai";
import { RiCloseLine } from "react-icons/ri";
import { useAuth } from "../../hooks/useAuth";
// @ts-expect-error - Ignore type error
import "@fontsource/lobster";

const ShipperNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login");
    }
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/shipper/orders/") && path !== "/shipper/orders") {
      return "Chi tiết đơn giao";
    }
    if (path.includes("/shipper/orders")) return "Quản lý đơn giao";
    if (path.includes("/shipper/dashboard") || path === "/shipper") {
      return "Tổng quan";
    }
    return "Giao hàng";
  };

  return (
    <div className="sticky top-0 z-10 flex h-16 w-full items-center justify-between bg-[#1E304B] px-6 text-white shadow-md">
      <div className="flex items-center gap-4">
        <div className="flex h-10 items-center">
          <h1
            style={{
              fontFamily: "'Lobster', cursive",
              fontSize: "3rem",
              color: "white",
            }}
            className="text-2xl"
          >
            FashionStore
          </h1>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-3 lg:hidden">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="mr-3 text-gray-600 hover:text-gray-900 focus:outline-none"
          >
            {isOpen ? <RiCloseLine size={24} /> : <AiOutlineMenu size={24} />}
          </button>
          <h1 className="text-xl font-bold text-gray-800">{getPageTitle()}</h1>
        </div>
        <Link
          to="/"
          className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
        >
          <AiOutlineHome size={20} />
          <span className="ml-1 font-medium">Trang chủ</span>
        </Link>
      </div>

      <div className="hidden lg:flex lg:items-center lg:justify-between lg:px-6 lg:py-3">
        <div className="flex items-center space-x-6">
          <Link
            to="/"
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
          >
            <AiOutlineHome size={20} />
            <span className="ml-1 font-medium">Trang chủ</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex cursor-pointer items-center text-red-600 hover:text-red-800 transition-colors"
          >
            <AiOutlineLogout className="mr-1" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-16 flex flex-col gap-2 border-b border-slate-200 bg-[#1E304B] px-4 py-3 lg:hidden">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[#16283C]"
          >
            <AiOutlineHome size={18} />
            Trang chủ
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-[#16283C]"
          >
            <AiOutlineLogout size={18} />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
};

export default ShipperNavbar;
