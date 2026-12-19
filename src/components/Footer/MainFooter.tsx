import { Link } from "react-router-dom";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { fashionHomeMockData } from "../../mocks/fashionHomeMockData";
// @ts-expect-error - Ignore type error
import "@fontsource/lobster";

const supportLinks = [
  { to: "/privacy-policy", label: "Chính sách bảo mật" },
  {
    to: "/shipping",
    label: "Chính sách giao hàng, đổi hàng và hoàn tiền",
  },
  { to: "/payment-policy", label: "Chính sách thanh toán" },
];

const MainFooter = () => {
  return (
    <footer className="mt-auto bg-[#0b1f4d] text-white">
      <div className="container mx-auto px-4 py-10 md:px-6 md:py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              to="/"
              className="inline-block text-white"
              style={{ fontFamily: "'Lobster', cursive", fontSize: "1.85rem" }}
            >
              {fashionHomeMockData.brandName}
            </Link>
            <ul className="mt-4 space-y-2 text-sm text-white/85">
              <li className="flex items-center gap-2">
                <FiPhone className="shrink-0" aria-hidden />
                <span>Hotline: 1900 6868</span>
              </li>
              <li className="flex items-center gap-2">
                <FiMail className="shrink-0" aria-hidden />
                <span>Email: support@fashionstore.vn</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">
              Hỗ trợ khách hàng
            </h2>
            <ul className="mt-4 space-y-2">
              {supportLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/85 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">
              Hệ thống cửa hàng
            </h2>
            <div className="mt-4 space-y-2 text-sm text-white/85">
              <p className="flex items-start gap-2">
                <FiMapPin className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  FashionStore
                  <br />
                  120 Nguyen Hue, Q1, TP.HCM
                </span>
              </p>
              <p>08:30 - 21:30 mỗi ngày</p>
              <Link
                to="/contact"
                className="inline-block pt-1 text-sm font-medium uppercase tracking-[0.08em] text-white hover:underline"
              >
                Xem thông tin liên hệ
              </Link>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">
              Phương thức thanh toán
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex h-10 items-center rounded-md bg-white px-3 text-sm font-semibold text-[#0b1f4d]">
                COD
              </span>
              <span className="inline-flex h-10 items-center overflow-hidden rounded-md bg-white px-2">
                <img
                  src="/image/vnpay.jpg"
                  alt="VNPay"
                  className="h-8 w-auto object-contain"
                />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-5 text-center text-sm text-white/75">
          © {new Date().getFullYear()} Bản quyền thuộc về{" "}
          {fashionHomeMockData.brandName}
        </div>
      </div>
    </footer>
  );
};

export default MainFooter;
