import { Navigate, Route, Routes } from "react-router-dom";
import OrderConfirmationPage from "../pages/main/order/OrderConfirmationPage";
import ProductDetailPage from "../pages/main/product/ProductDetailPage";
import ProductComparePage from "../pages/main/product/ProductComparePage";
import ProductListPage from "../pages/main/HomePage";
import LoginPage from "../pages/auth/login/LoginPage";
import RegisterPage from "../pages/auth/register/RegisterPage";
import OTPVerificationPage from "../pages/auth/otp/OTPVerificationPage";
import ForgotPasswordPage from "../pages/auth/forgotpassword/ForgotPasswordPage";
import AdminLayout from "./layout/AdminLayout";
import ShipperLayout from "./layout/ShipperLayout";
import FashionLandingPage from "../pages/main/home/FashionLandingPage";
import MainLayout from "./layout/MainLayout";
import Dashboard from "../pages/admin/dashboard/Dashboard";
import ShipperDashboard from "../pages/shipper/dashboard/ShipperDashboard";
import ShipperOrdersPage from "../pages/shipper/orders/ShipperOrdersPage";
import ShipperOrderDetailPage from "../pages/shipper/orders/ShipperOrderDetailPage";
import ListCustomerPage from "../pages/admin/user/CustomerPage";
import ListCategoriesPage from "../pages/admin/category/CategoriesPage";
import HomepageSettingsPage from "../pages/admin/site/HomepageSettingsPage";
import BlogArticlesPage from "../pages/admin/blog/BlogArticlesPage";
import BlogArticleEditorPage from "../pages/admin/blog/BlogArticleEditorPage";
import BlogArticlePage from "../pages/main/blog/BlogArticlePage";
import ListOrderPage from "../pages/admin/order/OrderPage";
import CartPage from "../pages/main/cart/CartPage";
import UserInformationPage from "../pages/main/user/UserInformationPage";
import UserManageOrderPage from "../pages/main/user/UserManageOrderPage";
import UserOrderDetailPage from "../pages/main/user/UserOrderDetailPage";
import UserCancelRequestsPage from "../pages/main/user/UserCancelRequestsPage";
import UserReturnRequestsPage from "../pages/main/user/UserReturnRequestsPage";
import UserReviewPage from "../pages/main/user/UserReviewPage";
import LikePage from "../pages/main/wishlist/wishlist";
import UserCouponsPage from "../pages/main/user/UserCouponsPage";
import ViewedProductsPage from "../pages/main/recently-viewed/ViewedProductsPage";
import ProductPage from "../pages/admin/product/ProductPage";
import DiscountPage from "../pages/admin/discount/DiscountPage";
import BrandPage from "../pages/admin/brand/BrandPage";
import ColorPage from "../pages/admin/color/ColorPage";
import SizePage from "../pages/admin/size/SizePage";
import VnpayReturnPage from "../pages/main/order/VnpayReturnPage";
import AdminProductDetailPage from "../pages/admin/product/AdminProductDetailPage";
import AuthGuard from "../pages/auth/AuthGuard";
import CouponsPage from "../pages/main/Coupons/Coupons";
import ResetPasswordPage from "../pages/auth/register/ResetPasswordPage";
import UserChangePasswordPage from "../pages/main/user/UserChangePasswordPage";
import UserSessionsPage from "../pages/main/user/UserSessionsPage";
import LinkedInfoPage from "../pages/main/product/LinkedInfoPage";
import ProductSetPage from "../pages/admin/product-set/ProductSetPage";
import ProductSetListPage from "../pages/main/product-set/ProductSetListPage";
import ProductSetDetailPage from "../pages/main/product-set/ProductSetDetailPage";
import ProductQuestionsPage from "../pages/admin/product-question/ProductQuestionsPage";

const AppRouter = () => {
  return (
    <Routes>
      {/* Auth routes - không cần layout */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/otp-verification" element={<OTPVerificationPage />} />
      <Route path="/forgotpassword" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/payment/vnpay-return" element={<VnpayReturnPage />} />
      <Route
        path="/payment/status"
        element={<Navigate to="/payment/vnpay-return" replace />}
      />
      <Route
        path="/payment/result"
        element={<Navigate to="/payment/vnpay-return" replace />}
      />

      {/* Admin routes - sử dụng AdminLayout */}
      <Route
        path="/admin/*"
        element={
          <AuthGuard adminOnly>
            <AdminLayout />
          </AuthGuard>
        }
      >
        <Route path="" element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="product-questions" element={<ProductQuestionsPage />} />
        <Route
          path="products/:productId"
          element={<AdminProductDetailPage />}
        />
        <Route path="products/discount" element={<DiscountPage />} />
        <Route path="users" element={<ListCustomerPage />} />
        <Route path="categories" element={<ListCategoriesPage />} />
        <Route path="homepage" element={<HomepageSettingsPage />} />
        <Route path="blog" element={<BlogArticlesPage />} />
        <Route path="blog/new" element={<BlogArticleEditorPage />} />
        <Route path="blog/:id" element={<BlogArticleEditorPage />} />
        <Route path="brand" element={<BrandPage />} />
        <Route path="color" element={<ColorPage />} />
        <Route path="size" element={<SizePage />} />
        <Route path="orders" element={<ListOrderPage />} />
        <Route path="product-sets" element={<ProductSetPage />} />
      </Route>

      {/* Shipper routes - layout riêng, UI trước / API sau */}
      <Route
        path="/shipper/*"
        element={
          <AuthGuard shipperOnly>
            <ShipperLayout />
          </AuthGuard>
        }
      >
        <Route path="" element={<ShipperDashboard />} />
        <Route path="dashboard" element={<ShipperDashboard />} />
        <Route path="orders" element={<ShipperOrdersPage />} />
        <Route path="orders/:orderId" element={<ShipperOrderDetailPage />} />
      </Route>

      {/* Main layout routes - sử dụng MainLayout với MainNavbar */}
      <Route path="/" element={<MainLayout />}>
        <Route path="" element={<FashionLandingPage />} />
        <Route path="blog/:slug" element={<BlogArticlePage />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="compare/:pair" element={<ProductComparePage />} />
        <Route path="product/:slug" element={<ProductDetailPage />} />
        <Route path="sets" element={<ProductSetListPage />} />
        <Route path="sets/:slug" element={<ProductSetDetailPage />} />
        <Route path="coupons" element={<CouponsPage />} />
        <Route path="contact" element={<LinkedInfoPage pageKey="contact" />} />
        <Route path="returns" element={<LinkedInfoPage pageKey="returns" />} />
        <Route
          path="refund-policy"
          element={<LinkedInfoPage pageKey="refund" />}
        />
        <Route
          path="shipping"
          element={<LinkedInfoPage pageKey="shipping" />}
        />
        <Route
          path="payment-policy"
          element={<LinkedInfoPage pageKey="payment" />}
        />
        <Route path="faq" element={<LinkedInfoPage pageKey="faq" />} />
        <Route
          path="size-guide"
          element={<LinkedInfoPage pageKey="size-guide" />}
        />
        <Route
          path="privacy-policy"
          element={<LinkedInfoPage pageKey="privacy-policy" />}
        />
        <Route path="terms" element={<LinkedInfoPage pageKey="terms" />} />
        <Route path="sitemap" element={<LinkedInfoPage pageKey="sitemap" />} />
        <Route
          path="cart"
          element={
            <AuthGuard>
              <CartPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-information"
          element={
            <AuthGuard>
              <UserInformationPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-manage-order"
          element={
            <AuthGuard>
              <UserManageOrderPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-order/:orderId"
          element={
            <AuthGuard>
              <UserOrderDetailPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-cancel-requests"
          element={
            <AuthGuard>
              <UserCancelRequestsPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-return-requests"
          element={
            <AuthGuard>
              <UserReturnRequestsPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-reviews"
          element={
            <AuthGuard>
              <UserReviewPage />
            </AuthGuard>
          }
        />
        <Route
          path="like-page"
          element={
            <AuthGuard>
              <LikePage />
            </AuthGuard>
          }
        />
        <Route
          path="user-coupons"
          element={
            <AuthGuard>
              <UserCouponsPage />
            </AuthGuard>
          }
        />
        <Route
          path="viewed-products"
          element={
            <AuthGuard>
              <ViewedProductsPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-change-password"
          element={
            <AuthGuard>
              <UserChangePasswordPage />
            </AuthGuard>
          }
        />
        <Route
          path="user-sessions"
          element={
            <AuthGuard>
              <UserSessionsPage />
            </AuthGuard>
          }
        />
        <Route
          path="order-confirmation"
          element={
            <AuthGuard>
              <OrderConfirmationPage />
            </AuthGuard>
          }
        />
      </Route>
    </Routes>
  );
};

export default AppRouter;
