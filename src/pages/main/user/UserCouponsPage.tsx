import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiBookmark, FiShoppingCart } from "react-icons/fi";
import Sidebar from "./components/Sidebar";
import CouponTicketCard from "../Coupons/CouponTicketCard";
import { useSavedCoupons } from "../../../hooks/useSavedCoupons";

const UserCouponsPage: React.FC = () => {
  const navigate = useNavigate();
  const { savedCoupons, loadingSaved } = useSavedCoupons();

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <div className="flex flex-1">
        <Sidebar />
        <div className="min-w-0 flex-1 p-6 sm:p-8 lg:p-10">
          <div className="w-full">
            <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
                  <FiBookmark className="h-7 w-7" aria-hidden />
                  Mã giảm giá đã lưu
                </h1>
                <p className="mt-2 text-sm text-gray-600 sm:text-base">
                  Các mã bạn đã lưu sẽ hiện ở đây và có thể chọn khi thanh toán.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/coupons"
                  className="inline-flex items-center rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50"
                >
                  Xem mã công khai
                </Link>
                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
                >
                  <FiShoppingCart className="h-4 w-4" aria-hidden />
                  Đến giỏ hàng
                </button>
              </div>
            </header>

            {loadingSaved ? (
              <div className="rounded-lg border border-gray-100 bg-white px-6 py-16 text-center text-sm text-stone-500 shadow-sm">
                Đang tải mã đã lưu...
              </div>
            ) : savedCoupons.length === 0 ? (
              <div className="rounded-lg border border-dashed border-stone-300 bg-white px-6 py-16 text-center shadow-sm">
                <p className="text-base font-medium text-stone-800">
                  Bạn chưa lưu mã giảm giá nào
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  Vào trang mã giảm giá và nhấn mã kèm biểu tượng lưu để giữ ưu đãi.
                </p>
                <Link
                  to="/coupons"
                  className="mt-4 inline-flex rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800"
                >
                  Đến trang mã giảm giá
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {savedCoupons.map((item) => (
                  <CouponTicketCard
                    key={item.id}
                    coupon={item.coupon}
                    saved={!item.isUsed}
                    used={item.isUsed}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserCouponsPage;
