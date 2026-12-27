import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import type { CreateOrderRequest } from "../../../models/request/create-order-request.model";
import {
  userOrderService,
} from "../../../repositories/order.repository";
import type { AddressResponse } from "../../../models/response/address-response.model";
import { inforApi } from "../../../repositories/infor.repository";
import { cartApi } from "../../../repositories/cart.repository";
import type { CartItem } from "../../../models/cart.model";
import type { CartOrderPreviewResponse } from "../../../models/response/cart-order-preview-response.model";
import { useSavedCoupons } from "../../../hooks/useSavedCoupons";
import {
  extractCartFromApiResponse,
  extractOrderPreview,
} from "../../../utils/normalize-cart-api";
import { getAvailableSavedCoupons } from "../../../utils/savedCoupons";
import {
  FaPlus,
  FaMapMarkerAlt,
  FaCreditCard,
  FaStickyNote,
  FaPercent,
  FaSpinner,
  FaExclamationTriangle,
  FaShoppingBag,
  FaArrowLeft,
  FaTruck,
} from "react-icons/fa";

interface Address {
  _id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  addressDetail: string;
  isDefault: boolean;
}

const mapApiAddressToCheckout = (address: AddressResponse): Address => ({
  _id: address.id,
  fullName: address.name,
  phone: address.phone,
  province: address.province,
  district: address.district,
  ward: address.ward,
  addressDetail: address.detail,
  isDefault: address.isDefault,
});

function getAxiosErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== "object" || error === null) return fallback;
  if (!("response" in error)) return fallback;
  const response = (error as { response?: { data?: unknown } }).response;
  if (typeof response !== "object" || response === null) return fallback;
  if (!("data" in response)) return fallback;
  const data = (response as { data: unknown }).data;
  if (typeof data !== "object" || data === null || !("message" in data)) {
    return fallback;
  }
  const message = (data as { message?: unknown }).message;
  return typeof message === "string" ? message : fallback;
}

const OrderSummary: React.FC = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "VNPAY">("COD");
  const [note, setNote] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [couponApplying, setCouponApplying] = useState(false);
  const [cartLoading, setCartLoading] = useState(true);
  const [previewData, setPreviewData] =
    useState<CartOrderPreviewResponse | null>(null);
  const [selectedItems, setSelectedItems] = useState<CartItem[]>([]);
  const navigate = useNavigate();
  const { savedCoupons, loadingSaved } = useSavedCoupons();
  const availableSavedCoupons = getAvailableSavedCoupons(savedCoupons);

  // Lấy giỏ hàng và preview đơn hàng
  useEffect(() => {
    const fetchCartAndPreview = async () => {
      try {
        setCartLoading(true);

        // Lấy giỏ hàng
        const cartRes = await cartApi.getCart();
        const cart = extractCartFromApiResponse(cartRes.data);

        if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
          toast.error("Giỏ hàng trống, vui lòng thêm sản phẩm");
          navigate("/cart");
          return;
        }

        // Lọc các sản phẩm đã chọn và có sẵn
        const selected = cart.cartItems.filter(
          (item: CartItem) => item.isSelected && item.isAvailable,
        );

        if (selected.length === 0) {
          toast.error("Vui lòng chọn ít nhất một sản phẩm để thanh toán");
          navigate("/cart");
          return;
        }

        setSelectedItems(selected);

        // Preview đơn hàng KHÔNG có mã giảm giá ban đầu
        const previewRes = await cartApi.previewBeforeOrder({});

        if (previewRes.data.success) {
          setPreviewData(extractOrderPreview(previewRes.data));
        }
      } catch {
        toast.error("Không thể tải thông tin giỏ hàng");
        navigate("/cart");
      } finally {
        setCartLoading(false);
      }
    };

    fetchCartAndPreview();
  }, [navigate]); // Loại bỏ couponCode khỏi dependency array

  // Lấy danh sách địa chỉ từ API user
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const res = await inforApi.getAddresses();
        const list = res.data.data ?? [];
        const userAddresses = list.map(mapApiAddressToCheckout);
        setAddresses(userAddresses);

        // Chọn địa chỉ mặc định hoặc địa chỉ đầu tiên
        const defaultAddr = userAddresses.find((a) => a.isDefault);
        setAddressId(defaultAddr?._id || userAddresses[0]?._id || "");
      } catch {
        setAddresses([]);
      }
    };
    fetchAddresses();
  }, []);

  // Áp dụng mã giảm giá
  const handleApplyCoupon = async (code = couponCode) => {
    const normalizedCode = code.trim();
    if (!normalizedCode) {
      toast.error("Vui lòng nhập mã giảm giá");
      return;
    }

    setCouponCode(normalizedCode);
    setCouponApplying(true);
    try {
      const previewRes = await cartApi.previewBeforeOrder({
        couponCode: normalizedCode,
      });

      if (previewRes.data.success) {
        const preview = extractOrderPreview(previewRes.data);
        setPreviewData(preview);
        if (preview?.couponApplied) {
          toast.success("Áp dụng mã giảm giá thành công!");
        } else {
          toast.error(previewRes.data.message || "Mã giảm giá không hợp lệ");
        }
      } else {
        toast.error(previewRes.data.message || "Mã giảm giá không hợp lệ");
      }
    } catch (error: unknown) {
      toast.error(getAxiosErrorMessage(error, "Lỗi khi áp dụng mã giảm giá"));
    } finally {
      setCouponApplying(false);
    }
  };

  const handleOrder = async () => {
    if (!addressId) {
      toast.error("Vui lòng chọn địa chỉ giao hàng");
      return;
    }

    setLoading(true);
    try {
      const orderData: CreateOrderRequest = {
        addressId,
        paymentMethod: paymentMethod === "VNPAY" ? "vnpay" : "cod",
        note: note.trim(),
        couponCode: couponCode.trim() || undefined,
      };

      const res = await userOrderService.createOrder(orderData);

      if (res.data.success) {
        if (paymentMethod === "VNPAY" && res.data.data?.paymentUrl) {
          window.location.href = res.data.data.paymentUrl;
          return;
        }

        toast.success("Đặt hàng thành công!");
        navigate("/user-manage-order");
      }
    } catch (error: unknown) {
      const errorMessage = getAxiosErrorMessage(
        error,
        "Đặt hàng thất bại! Vui lòng thử lại.",
      );
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const totalUnits =
    previewData?.totalQuantity ??
    selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-6 motion-safe:animate-pulse">
          <div className="h-10 w-40 rounded-lg bg-slate-200" />
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-28 bg-slate-200" />
            <div className="grid gap-6 p-6 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <div className="h-48 rounded-xl bg-slate-100" />
                <div className="h-36 rounded-xl bg-slate-100" />
                <div className="h-32 rounded-xl bg-slate-100" />
              </div>
              <div className="h-80 rounded-xl bg-slate-100 lg:col-span-1" />
            </div>
          </div>
          <p className="text-center text-sm text-slate-600">
            Đang tải thông tin đơn hàng...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100/90 px-4 py-6 pb-12 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-md text-sm font-medium text-slate-600 transition-colors duration-200 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          <FaArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Quay lại giỏ hàng
        </Link>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50">
          <header className="border-b border-slate-800/10 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-6 py-8 text-white sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200/90">
              Thanh toán
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Xác nhận đơn hàng
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Kiểm tra sản phẩm, địa chỉ và phương thức thanh toán trước khi đặt
              hàng.
            </p>
          </header>

          <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-3 lg:gap-8 lg:p-8">
            <div className="space-y-5 lg:col-span-2">
              <section
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                aria-labelledby="checkout-products-heading"
              >
                <h2
                  id="checkout-products-heading"
                  className="mb-4 flex flex-wrap items-center gap-2 text-lg font-semibold text-slate-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <FaShoppingBag className="h-4 w-4" aria-hidden />
                  </span>
                  Sản phẩm đã chọn
                  <span className="ml-auto text-sm font-normal text-slate-500">
                    {selectedItems.length} món · {totalUnits} sản phẩm
                  </span>
                </h2>
                <div className="max-h-[min(18rem,50vh)] space-y-3 overflow-y-auto pr-1">
                  {selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 transition-colors duration-200 hover:border-slate-200 hover:bg-white"
                    >
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="h-16 w-16 shrink-0 rounded-lg bg-slate-50 object-contain ring-1 ring-slate-200/80"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-medium text-slate-900">
                          {item.productName}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                          <span>Màu {item.variant.color.name}</span>
                          <span>Size {item.size.value}</span>
                          <span>SL ×{item.quantity}</span>
                        </div>
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums text-blue-700">
                        {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                aria-labelledby="checkout-address-heading"
              >
                <h2
                  id="checkout-address-heading"
                  className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <FaMapMarkerAlt className="h-4 w-4" aria-hidden />
                  </span>
                  Địa chỉ giao hàng
                </h2>
                {addresses.length === 0 ? (
                  <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/80 py-8 text-center">
                    <FaExclamationTriangle
                      className="mx-auto mb-3 text-2xl text-amber-500"
                      aria-hidden
                    />
                    <p className="mb-4 text-sm text-slate-600">
                      Bạn chưa có địa chỉ giao hàng
                    </p>
                    <Link
                      to="/user-information"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    >
                      <FaPlus aria-hidden />
                      Thêm địa chỉ
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label
                      htmlFor="checkout-shipping-address"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Chọn địa chỉ
                    </label>
                    <select
                      id="checkout-shipping-address"
                      className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      value={addressId}
                      onChange={(e) => setAddressId(e.target.value)}
                    >
                      {addresses.map((addr) => (
                        <option key={addr._id} value={addr._id}>
                          {addr.fullName} - {addr.phone} | {addr.addressDetail},{" "}
                          {addr.ward}, {addr.district}, {addr.province}
                          {addr.isDefault}
                        </option>
                      ))}
                    </select>
                    <Link
                      to="/user-information"
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-blue-700 transition-colors duration-200 hover:text-blue-800 focus:outline-none focus-visible:underline"
                    >
                      <FaPlus className="h-3 w-3 shrink-0" aria-hidden />
                      Thêm địa chỉ mới
                    </Link>
                  </div>
                )}
              </section>

              <section
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                aria-labelledby="checkout-payment-heading"
              >
                <h2
                  id="checkout-payment-heading"
                  className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <FaCreditCard className="h-4 w-4" aria-hidden />
                  </span>
                  Phương thức thanh toán
                </h2>
                <fieldset>
                  <legend className="sr-only">
                    Chọn phương thức thanh toán
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("COD")}
                      className={`cursor-pointer rounded-xl border-2 p-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                        paymentMethod === "COD"
                          ? "border-blue-600 bg-blue-50/80"
                          : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                      }`}
                    >
                      <div className="flex gap-3">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            paymentMethod === "COD"
                              ? "border-blue-600 bg-blue-600"
                              : "border-slate-300 bg-white"
                          }`}
                          aria-hidden
                        >
                          {paymentMethod === "COD" ? (
                            <span className="h-2 w-2 rounded-full bg-white" />
                          ) : null}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">COD</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            Thanh toán khi nhận hàng
                          </p>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("VNPAY")}
                      className={`cursor-pointer rounded-xl border-2 p-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                        paymentMethod === "VNPAY"
                          ? "border-blue-600 bg-blue-50/80"
                          : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                      }`}
                    >
                      <div className="flex gap-3">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            paymentMethod === "VNPAY"
                              ? "border-blue-600 bg-blue-600"
                              : "border-slate-300 bg-white"
                          }`}
                          aria-hidden
                        >
                          {paymentMethod === "VNPAY" ? (
                            <span className="h-2 w-2 rounded-full bg-white" />
                          ) : null}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">VNPAY</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            Thanh toán online an toàn
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </fieldset>
              </section>

              <section
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                aria-labelledby="checkout-note-heading"
              >
                <h2
                  id="checkout-note-heading"
                  className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <FaStickyNote className="h-4 w-4" aria-hidden />
                  </span>
                  Ghi chú đơn hàng
                </h2>
                <textarea
                  id="checkout-order-note"
                  aria-label="Ghi chú cho đơn hàng"
                  className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nhập ghi chú cho đơn hàng (không bắt buộc)..."
                />
              </section>
            </div>

            <div className="lg:col-span-1">
              <aside className="sticky top-6 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/50 sm:p-5">
                <h2 className="text-lg font-semibold text-slate-900">
                  Tóm tắt đơn hàng
                </h2>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <FaPercent
                      className="text-amber-600 shrink-0"
                      aria-hidden
                    />
                    Mã giảm giá
                  </h3>
                  {loadingSaved && (
                    <p className="mb-2 text-xs text-slate-500">
                      Đang tải mã đã lưu...
                    </p>
                  )}
                  {availableSavedCoupons.length > 0 && (
                    <div className="mb-3 space-y-2">
                      <p className="text-xs font-medium text-slate-600">
                        Mã đã lưu
                      </p>
                      <div className="flex flex-col gap-2">
                        {availableSavedCoupons.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              void handleApplyCoupon(item.coupon.code)
                            }
                            disabled={couponApplying}
                            className="flex min-h-[2.5rem] items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm transition-colors hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <span className="font-mono font-semibold text-slate-900">
                              {item.coupon.code}
                            </span>
                            <span className="text-xs text-slate-500">
                              {item.coupon.type === "percent"
                                ? `Giảm ${item.coupon.value}%`
                                : `Giảm ${item.coupon.value.toLocaleString("vi-VN")}đ`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                    <input
                      type="text"
                      className="min-h-[2.5rem] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Nhập mã"
                      disabled={couponApplying}
                      aria-label="Mã giảm giá"
                    />
                    <button
                      type="button"
                      onClick={() => void handleApplyCoupon()}
                      disabled={couponApplying}
                      className="inline-flex min-h-[2.5rem] cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-amber-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {couponApplying ? (
                        <>
                          <FaSpinner
                            className="h-4 w-4 shrink-0 motion-safe:animate-spin"
                            aria-hidden
                          />
                          Đang kiểm tra
                        </>
                      ) : (
                        "Áp dụng"
                      )}
                    </button>
                  </div>
                  {previewData?.couponApplied && previewData?.couponDetail && (
                    <div
                      className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
                      role="status"
                    >
                      Đã áp dụng mã{" "}
                      <strong className="font-semibold">
                        {previewData.couponDetail.code}
                      </strong>
                    </div>
                  )}
                </div>

                {previewData && (
                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Tạm tính ({totalUnits} sản phẩm)</span>
                      <span className="font-medium tabular-nums text-slate-900">
                        {previewData.subTotal.toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                    {previewData.discount > 0 && (
                      <div className="flex justify-between text-sm text-emerald-700">
                        <span>Giảm giá</span>
                        <span className="font-medium tabular-nums">
                          -{previewData.discount.toLocaleString("vi-VN")}đ
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <FaTruck
                          className="text-slate-400 shrink-0"
                          aria-hidden
                        />
                        Phí vận chuyển
                      </span>
                      <span className="font-medium tabular-nums text-slate-900">
                        {previewData.shippingFee > 0
                          ? `${previewData.shippingFee.toLocaleString("vi-VN")}đ`
                          : "Miễn phí"}
                      </span>
                    </div>
                    <div className="my-1 border-t border-slate-200" />
                    <div className="flex justify-between text-base font-semibold text-slate-900">
                      <span>Tổng cộng</span>
                      <span className="tabular-nums text-blue-700">
                        {previewData.totalPrice.toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOrder}
                  disabled={loading || !addressId || selectedItems.length === 0}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/25 transition-all duration-200 hover:from-blue-700 hover:to-blue-800 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <FaSpinner
                        className="h-5 w-5 shrink-0 motion-safe:animate-spin"
                        aria-hidden
                      />
                      Đang xử lý...
                    </>
                  ) : (
                    "Xác nhận đặt hàng"
                  )}
                </button>

                {paymentMethod === "VNPAY" && (
                  <p className="text-center text-xs leading-relaxed text-slate-500">
                    Sau khi xác nhận, bạn sẽ được chuyển tới cổng thanh toán
                    VNPAY.
                  </p>
                )}
              </aside>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
