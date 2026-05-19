import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaHome,
  FaReceipt,
  FaRedo,
  FaShieldAlt,
} from "react-icons/fa";
import { paymentService } from "../../../repositories/order.repository";

type ViewState = "verifying" | "success" | "failed" | "error";

interface PaymentView {
  state: ViewState;
  orderId?: string;
  orderCode?: string;
  transactionId?: string;
  amount?: string;
  message?: string;
}

const VNPAY_ERROR_MESSAGES: Record<string, string> = {
  "00": "Giao dịch thành công",
  "07": "Giao dịch bị nghi ngờ gian lận",
  "09": "Thẻ/tài khoản chưa đăng ký Internet Banking",
  "10": "Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần",
  "11": "Đã hết hạn chờ thanh toán",
  "12": "Thẻ/tài khoản bị khóa",
  "24": "Khách hàng hủy giao dịch",
  "51": "Tài khoản không đủ số dư",
  "65": "Vượt quá hạn mức giao dịch trong ngày",
  "75": "Ngân hàng thanh toán đang bảo trì",
  "99": "Lỗi không xác định",
};

const formatAmount = (amount?: number) =>
  amount != null
    ? new Intl.NumberFormat("vi-VN").format(amount) + " ₫"
    : undefined;

const VnpayReturnPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState<PaymentView>({ state: "verifying" });
  const pollCount = useRef(0);
  const maxPolls = 8;

  const buildVnpayParams = useCallback(() => {
    const queryParams = new URLSearchParams(location.search);
    const params: Record<string, string> = {};
    queryParams.forEach((value, key) => {
      if (key.startsWith("vnp_")) params[key] = value;
    });
    return params;
  }, [location.search]);

  const verifyPayment = useCallback(async (): Promise<PaymentView> => {
    const params = buildVnpayParams();
    const responseCode = params.vnp_ResponseCode;

    if (!params.vnp_TxnRef || !responseCode) {
      return {
        state: "error",
        message: "Thiếu thông tin thanh toán từ VNPAY",
      };
    }

    try {
      const res = await paymentService.verifyVnpay(params);
      const data = res.data.data;

      if (!data.validSignature) {
        return {
          state: "error",
          message: "Chữ ký thanh toán không hợp lệ",
        };
      }

      const amountLabel = formatAmount(data.amount);
      const base = {
        orderId: data.orderId,
        orderCode: data.orderCode,
        transactionId: data.transactionId,
        amount: amountLabel,
      };

      if (data.paymentStatus === "PAID") {
        return {
          state: "success",
          message: data.message || "Thanh toán thành công",
          ...base,
        };
      }

      if (
        data.gatewaySuccess &&
        (data.paymentStatus === "PENDING" || data.paymentStatus === "UNPAID")
      ) {
        if (pollCount.current < maxPolls) {
          pollCount.current += 1;
          await new Promise((r) => setTimeout(r, 1500));
          return verifyPayment();
        }
        return {
          state: "error",
          message:
            "Thanh toán đã ghi nhận tại VNPAY nhưng hệ thống chưa đồng bộ. Vui lòng kiểm tra lại đơn hàng sau ít phút.",
          ...base,
        };
      }

      if (!data.gatewaySuccess) {
        const gatewayMsg =
          VNPAY_ERROR_MESSAGES[responseCode] ||
          data.message ||
          `Thanh toán thất bại (mã ${responseCode})`;
        return {
          state: "failed",
          message: gatewayMsg,
          ...base,
        };
      }

      return {
        state: "failed",
        message: data.message || "Thanh toán không thành công",
        ...base,
      };
    } catch {
      return {
        state: "error",
        message: "Không thể xác minh thanh toán. Vui lòng kiểm tra đơn hàng.",
      };
    }
  }, [buildVnpayParams]);

  useEffect(() => {
    pollCount.current = 0;
    setView({ state: "verifying" });
    verifyPayment().then(setView);
  }, [verifyPayment]);

  const handleRepay = () => {
    if (view.orderId) {
      navigate(`/user-order-detail/${view.orderId}`);
      return;
    }
    navigate("/user-manage-order");
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-slate-50 via-white to-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500" />
          <div className="p-8 sm:p-10">
            {view.state === "verifying" && (
              <div className="text-center py-6">
                <div className="relative inline-flex mb-6">
                  <div className="absolute inset-0 rounded-full bg-blue-100 animate-ping opacity-40" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                    <FaShieldAlt className="text-3xl text-blue-600" />
                  </div>
                  <FaSpinner className="absolute -bottom-1 -right-1 text-2xl text-blue-600 animate-spin bg-white rounded-full p-0.5" />
                </div>
                <h1 className="text-2xl font-bold text-slate-800 mb-2">
                  Đang xác minh thanh toán
                </h1>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Vui lòng không đóng trang. Hệ thống đang kiểm tra chữ ký và
                  trạng thái giao dịch với VNPAY...
                </p>
              </div>
            )}

            {view.state === "success" && (
              <div className="text-center py-4">
                <FaCheckCircle className="text-6xl text-emerald-500 mx-auto mb-5" />
                <h1 className="text-2xl sm:text-3xl font-bold text-emerald-700 mb-2">
                  Thanh toán thành công
                </h1>
                <p className="text-slate-600 mb-6">{view.message}</p>
                <dl className="text-left bg-emerald-50/80 border border-emerald-100 rounded-xl p-5 space-y-2 text-sm">
                  {view.orderCode && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Mã đơn hàng</dt>
                      <dd className="font-semibold text-slate-800">
                        {view.orderCode}
                      </dd>
                    </div>
                  )}
                  {view.transactionId && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Mã giao dịch</dt>
                      <dd className="font-mono text-slate-800 text-xs sm:text-sm">
                        {view.transactionId}
                      </dd>
                    </div>
                  )}
                  {view.amount && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Số tiền</dt>
                      <dd className="font-semibold text-emerald-700">
                        {view.amount}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {view.state === "failed" && (
              <div className="text-center py-4">
                <FaTimesCircle className="text-6xl text-rose-500 mx-auto mb-5" />
                <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 mb-2">
                  Thanh toán thất bại
                </h1>
                <p className="text-slate-600 mb-6">{view.message}</p>
                <p className="text-sm text-slate-500 bg-rose-50 border border-rose-100 rounded-lg px-4 py-3">
                  Đơn hàng vẫn được lưu. Bạn có thể thanh toán lại từ chi tiết
                  đơn hàng.
                </p>
              </div>
            )}

            {view.state === "error" && (
              <div className="text-center py-4">
                <FaTimesCircle className="text-6xl text-amber-500 mx-auto mb-5" />
                <h1 className="text-2xl font-bold text-amber-700 mb-2">
                  Không xác minh được
                </h1>
                <p className="text-slate-600">{view.message}</p>
              </div>
            )}

            {view.state !== "verifying" && (
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                {view.orderId ? (
                  <Link
                    to={`/user-order-detail/${view.orderId}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                  >
                    <FaReceipt />
                    Xem đơn hàng
                  </Link>
                ) : (
                  <Link
                    to="/user-manage-order"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                  >
                    <FaReceipt />
                    Xem đơn hàng
                  </Link>
                )}
                <Link
                  to="/"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <FaHome />
                  Về trang chủ
                </Link>
                {view.state === "failed" && view.orderId && (
                  <button
                    type="button"
                    onClick={handleRepay}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition-colors"
                  >
                    <FaRedo />
                    Thanh toán lại
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VnpayReturnPage;