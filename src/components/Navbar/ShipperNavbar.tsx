import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AiOutlineHome, AiOutlineLogout, AiOutlineMenu } from "react-icons/ai";
import { RiCloseLine } from "react-icons/ri";
import { FaTruck } from "react-icons/fa";
import { useAuth } from "../../hooks/useAuth";

const ShipperNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();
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
    if (path.includes("/shipper/orders")) return "Đơn giao hàng";
    if (path.includes("/shipper/dashboard") || path === "/shipper") {
      return "Tổng quan giao hàng";
    }
    return "Shipper";
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between bg-[#14532d] px-4 text-white shadow-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="cursor-pointer text-teal-100 lg:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Menu"
        >
          {isOpen ? <RiCloseLine size={24} /> : <AiOutlineMenu size={22} />}
        </button>
        <div className="flex min-w-0 items-center gap-2">
          <FaTruck className="hidden shrink-0 text-teal-200 sm:block" />
          <div className="min-w-0">
            <p className="truncate font-[family-name:Georgia,serif] text-xl tracking-tight text-white sm:text-2xl">
              FashionStore
            </p>
            <p className="truncate text-xs text-emerald-100/80">
              {getPageTitle()}
            </p>
          </div>
        </div>
      </div>

      <div className="hidden items-center gap-5 lg:flex">
        {user?.name && (
          <span className="max-w-[160px] truncate text-sm text-emerald-100">
            {user.name}
          </span>
        )}
        <Link
          to="/"
          className="flex items-center gap-1 text-emerald-100 transition-colors hover:text-white"
        >
          <AiOutlineHome size={18} />
          <span className="text-sm font-medium">Trang chủ</span>
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex cursor-pointer items-center gap-1 text-rose-200 transition-colors hover:text-rose-100"
        >
          <AiOutlineLogout size={18} />
          <span className="text-sm font-medium">Đăng xuất</span>
        </button>
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-16 flex flex-col gap-2 border-b border-emerald-900 bg-[#14532d] px-4 py-3 lg:hidden">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-emerald-900/50"
          >
            <AiOutlineHome size={18} />
            Trang chủ
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-200 hover:bg-emerald-900/50"
          >
            <AiOutlineLogout size={18} />
            Đăng xuất
          </button>
        </div>
      )}
    </header>
  );
};

export default ShipperNavbar;
