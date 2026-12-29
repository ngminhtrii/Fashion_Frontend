import React from "react";
import { Popconfirm } from "antd";
import {
  FaUser,
  FaClipboardList,
  FaHeart,
  FaSignOutAlt,
  FaStar,
  FaTimesCircle,
  FaUndo,
  FaKey,
  // FaLaptopCode,
  FaEye,
  // FaTicketAlt,
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../../hooks/useAuth";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch {
      navigate("/");
    }
  };

  const menuItems = [
    {
      path: "/user-information",
      icon: <FaUser className="text-xl" />,
      label: "Thông tin tài khoản",
    },
    {
      path: "/user-manage-order",
      icon: <FaClipboardList className="text-xl" />,
      label: "Quản lý đơn hàng",
    },
    {
      path: "/user-cancel-requests",
      icon: <FaTimesCircle className="text-xl" />,
      label: "Yêu cầu hủy đơn",
    },
    {
      path: "/user-return-requests",
      icon: <FaUndo className="text-xl" />,
      label: "Yêu cầu trả hàng",
    },
    {
      path: "/user-reviews",
      icon: <FaStar className="text-xl" />,
      label: "Đánh giá của tôi",
    },
    {
      path: "/like-page",
      icon: <FaHeart className="text-xl" />,
      label: "Sản phẩm yêu thích",
    },
    // {
    //   path: "/user-coupons",
    //   icon: <FaTicketAlt className="text-xl" />,
    //   label: "Mã giảm giá đã lưu",
    // },
    {
      path: "/viewed-products",
      icon: <FaEye className="text-xl" />,
      label: "Sản phẩm đã xem",
    },
    {
      path: "/user-change-password",
      icon: <FaKey className="text-xl" />,
      label: "Đổi mật khẩu",
    },
    // {
    //   path: "/user-sessions",
    //   icon: <FaLaptopCode className="text-xl" />,
    //   label: "Phiên đăng nhập",
    // },
    {
      path: "/logout",
      icon: <FaSignOutAlt className="text-xl" />,
      label: "Đăng xuất",
      onClick: handleLogout,
    },
  ];

  return (
    <div className="ml-4 mt-6 w-64 flex-shrink-0 self-start rounded-lg bg-white p-5 shadow-md sticky top-24">
      <div className="flex flex-col items-center mb-6 pt-3">
        <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center mb-3">
          <FaUser className="text-4xl text-blue-500" />
        </div>
        <h3 className="text-lg font-bold">Tài khoản của tôi</h3>
      </div>

      <nav>
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const button = (
              <button
                type="button"
                className={`flex w-full cursor-pointer items-center rounded-lg p-3 text-left transition-colors duration-200 ${
                  location.pathname === item.path
                    ? "bg-blue-600 font-medium text-white shadow-sm"
                    : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                }`}
                onClick={
                  item.onClick ? undefined : () => navigate(item.path)
                }
              >
                <div className="mr-3">{item.icon}</div>
                <span>{item.label}</span>
              </button>
            );

            return (
              <li key={item.path}>
                {item.onClick ? (
                  <Popconfirm
                    title="Xác nhận đăng xuất"
                    description="Bạn có chắc muốn đăng xuất khỏi tài khoản này không?"
                    onConfirm={item.onClick}
                    okText="Đăng xuất"
                    cancelText="Hủy"
                    okButtonProps={{ danger: true }}
                  >
                    {button}
                  </Popconfirm>
                ) : (
                  button
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
