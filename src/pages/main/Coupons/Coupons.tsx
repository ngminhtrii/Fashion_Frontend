import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { publicCouponService } from "../../../repositories/coupon.repository";
import type { Coupon } from "../../../models/coupon.model";
import { toast } from "react-hot-toast";
import {
  FiSearch,
  FiLoader,
  FiShoppingCart,
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiGift,
  FiBookmark,
  FiTag,
} from "react-icons/fi";
import CouponTicketCard from "./CouponTicketCard";
import { useSavedCoupons } from "../../../hooks/useSavedCoupons";
import { useAuth } from "../../../hooks/useAuth";

const FILTER_OPTIONS: { id: "all" | "percent" | "fixed"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "percent", label: "Giảm %" },
  { id: "fixed", label: "Giảm tiền" },
];

const CouponsPage: React.FC = () => {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState<"all" | "percent" | "fixed">(
    "all",
  );
  const { isAuthenticated } = useAuth();
  const { savedCoupons, savingCode, saveCoupon, isSaved } = useSavedCoupons();
  const limit = 12;

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: currentPage,
        limit,
        ...(filterType !== "all" && { type: filterType }),
      };

      const response = await publicCouponService.getPublicCoupons(params);

      if (response.data.success) {
        const rows = response.data.data ?? [];
        setCoupons(rows as Coupon[]);
        setTotalPages(response.data.pagination?.totalPages ?? 1);
      } else {
        setError("Không thể tải danh sách mã giảm giá");
        toast.error("Không thể tải danh sách mã giảm giá");
      }
    } catch {
      setError("Có lỗi xảy ra khi tải dữ liệu mã giảm giá");
      toast.error("Không thể tải danh sách mã giảm giá");
    } finally {
      setLoading(false);
    }
  }, [currentPage, filterType]);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterType]);

  const filteredCoupons = coupons.filter(
    (coupon) =>
      coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.description.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200/80 bg-white">
        <div className="container mx-auto px-4 py-10 md:px-6 md:py-14">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="-ml-2 mb-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-stone-600 transition-colors duration-200 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
          >
            <FiArrowLeft className="h-4 w-4" aria-hidden />
            Quay về trang chủ
          </button>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-900 mt-2 md:text-4xl">
                Ưu đãi độc quyền
              </p>
              {/* <h1 className="text-xs mt-2 text-3xl font-bold uppercase tracking-tight text-stone-900 md:text-4xl">
                Mã giảm giá
              </h1> */}
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600 md:text-base">
                Lưu mã vào tài khoản, rồi chọn mã đã lưu khi thanh toán để nhận
                ưu đãi cho đơn hàng thời trang của bạn.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAuthenticated ? (
                <Link
                  to="/user-coupons"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 shadow-sm transition-colors duration-200 hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                >
                  <FiBookmark className="h-4 w-4" aria-hidden />
                  Mã đã lưu
                </Link>
              ) : null}
              <Link
                to="/cart"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 shadow-sm transition-colors duration-200 hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
              >
                <FiShoppingCart className="h-4 w-4" aria-hidden />
                Đến giỏ hàng
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:px-6 md:py-10">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <FiSearch
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Tìm theo mã hoặc mô tả..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 transition-colors duration-200 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm mã giảm giá"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Lọc loại mã giảm giá"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterType(opt.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
                  filterType === opt.id
                    ? "bg-stone-900 text-white"
                    : "border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div
            className="flex flex-col items-center justify-center gap-3 py-20"
            role="status"
            aria-live="polite"
          >
            <FiLoader className="h-8 w-8 animate-spin text-amber-600" />
            <span className="text-sm text-stone-600">
              Đang tải mã giảm giá...
            </span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50/50 px-6 py-12 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={fetchCoupons}
              className="mt-4 cursor-pointer rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
            >
              Thử lại
            </button>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/80 px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
              <FiGift className="h-7 w-7 text-stone-400" aria-hidden />
            </div>
            <p className="text-base font-medium text-stone-800">
              {searchTerm ? "Không tìm thấy mã phù hợp" : "Chưa có mã giảm giá"}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              {searchTerm
                ? "Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
                : "Hãy quay lại sau để không bỏ lỡ ưu đãi mới."}
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-stone-500">
              Hiển thị{" "}
              <span className="font-medium text-stone-800">
                {filteredCoupons.length}
              </span>{" "}
              mã giảm giá
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCoupons.map((coupon) => (
                <CouponTicketCard
                  key={coupon.id}
                  coupon={coupon}
                  saved={isSaved(coupon.code)}
                  used={savedCoupons.some(
                    (item) =>
                      item.coupon.code.toUpperCase() ===
                        coupon.code.toUpperCase() && item.isUsed,
                  )}
                  saving={savingCode === coupon.code.toUpperCase()}
                  onSave={saveCoupon}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                className="mt-10 flex items-center justify-center gap-2"
                aria-label="Phân trang mã giảm giá"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition-colors duration-200 hover:border-stone-300 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  aria-label="Trang trước"
                >
                  <FiChevronLeft className="h-4 w-4" />
                  Trước
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`min-w-[2.25rem] cursor-pointer rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
                          currentPage === page
                            ? "bg-stone-900 text-white"
                            : "border border-stone-200 bg-white text-stone-600 hover:border-stone-300"
                        }`}
                        aria-current={currentPage === page ? "page" : undefined}
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition-colors duration-200 hover:border-stone-300 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  aria-label="Trang sau"
                >
                  Tiếp
                  <FiChevronRight className="h-4 w-4" />
                </button>
              </nav>
            )}
          </>
        )}

        <section
          className="mt-16 rounded-2xl border border-stone-200 bg-white p-6 md:p-8"
          aria-labelledby="coupon-guide-heading"
        >
          <h2
            id="coupon-guide-heading"
            className="text-lg font-semibold tracking-tight text-stone-900 md:text-xl"
          >
            Cách sử dụng mã
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Ba bước đơn giản để áp dụng ưu đãi khi thanh toán
          </p>

          <ol className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: FiBookmark,
                title: "Lưu mã",
                desc: "Nhấn mã kèm biểu tượng lưu trên thẻ voucher để giữ mã trong tài khoản.",
              },
              {
                step: "02",
                icon: FiShoppingCart,
                title: "Thêm vào giỏ",
                desc: "Chọn sản phẩm và đảm bảo đơn đạt giá trị tối thiểu.",
              },
              {
                step: "03",
                icon: FiTag,
                title: "Áp dụng tại giỏ",
                desc: "Chọn mã đã lưu hoặc nhập mã để xem số tiền được giảm.",
              },
            ].map((item) => (
              <li
                key={item.step}
                className="relative rounded-xl border border-stone-100 bg-stone-50/80 p-5 transition-colors duration-200 hover:border-amber-200/80 hover:bg-amber-50/30"
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700/80">
                  Bước {item.step}
                </span>
                <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-stone-800 shadow-sm ring-1 ring-stone-200">
                  <item.icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
};

export default CouponsPage;
