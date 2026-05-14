import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaHeart, FaTrash } from "react-icons/fa";
import wishlistService from "../../../repositories/wishlist.repository";
import type { Product } from "../../../models/product.model";
import type { WishlistProduct } from "../../../models/wishlist.model";
import { useAuth } from "../../../hooks/useAuth";
import ProductCard from "../product/ProductCard";
import Sidebar from "../user/components/Sidebar";

const LikePage: React.FC = () => {
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    fetchWishlist();
  }, [isAuthenticated, navigate]);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const response = await wishlistService.getWishlist();

      if (response.data && response.data.success) {
        setWishlist(response.data.wishlist || []);
      } else {
        toast.error("Không thể tải danh sách yêu thích");
      }
    } catch (error) {
      console.error("Lỗi khi tải wishlist:", error);
      toast.error("Không thể tải danh sách yêu thích");
    } finally {
      setLoading(false);
    }
  };

  const removeProduct = async (wishlistItemId: string) => {
    try {
      setRemovingItems((prev) => {
        const newSet = new Set(prev);
        newSet.add(wishlistItemId);
        return newSet;
      });

      const response = await wishlistService.removeFromWishlist(wishlistItemId);

      if (response.data && response.data.success) {
        setWishlist((prev) =>
          prev.filter((item) => item.id !== wishlistItemId)
        );
        toast.success("Đã xóa sản phẩm khỏi danh sách yêu thích");
      } else {
        toast.error("Xóa sản phẩm yêu thích thất bại!");
      }
    } catch (error) {
      console.error("Lỗi khi xóa khỏi wishlist:", error);
      toast.error("Xóa sản phẩm yêu thích thất bại!");
    } finally {
      setRemovingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(wishlistItemId);
        return newSet;
      });
    }
  };

  const convertWishlistToProductCard = (
    wishlistItem: WishlistProduct,
  ): Product => {
    const base = wishlistItem.product;
    const v = wishlistItem.variant;
    const price = v?.priceFinal ?? base.price ?? 0;
    const orig = v?.price ?? base.price ?? price;
    const pct = v?.percentDiscount ?? 0;
    return {
      id: base.id,
      name: base.name,
      slug: base.slug,
      images: (base.images || []).map((im, i) => ({
        url: im.url,
        publicId: "",
        isMain: i === 0,
        displayOrder: i,
      })),
      rating: base.rating,
      numReviews: base.numReviews,
      price,
      originalPrice: orig,
      priceRange: { min: price, max: price, isSinglePrice: true },
      averageRating: base.rating ?? 0,
      reviewCount: base.numReviews ?? 0,
      hasDiscount: pct > 0,
      discountPercent: pct,
      salePercentage: pct,
      stockStatus: "in_stock",
    };
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (wishlist.length === 0) {
      return (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm">
          <div className="text-6xl text-red-200 mb-4 flex justify-center">
            <FaHeart />
          </div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">
            Danh sách yêu thích trống
          </h2>
          <p className="text-gray-500 mb-6">
            Bạn chưa thêm sản phẩm nào vào danh sách yêu thích
          </p>
          <button
            onClick={() => navigate("/products")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Khám phá sản phẩm ngay
          </button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlist.map((item) => (
          <div key={item.id} className="relative">
            {/* ProductCard */}
            <ProductCard
              product={convertWishlistToProductCard(item)}
              onClick={() =>
                navigate(`/product/${item.product.slug || item.product.id}`)
              }
            />

            {/* Nút xóa - Đặt ở góc dưới bên phải và làm to hơn */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeProduct(item.id);
              }}
              disabled={removingItems.has(item.id)}
              className="absolute bottom-2 right-2 z-10 bg-white p-3 rounded-full shadow-lg hover:bg-red-100 transition-colors"
              title="Xóa khỏi yêu thích"
            >
              {removingItems.has(item.id) ? (
                <div className="h-6 w-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <FaTrash className="text-red-500" size={20} />
              )}
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar />

        {/* Main content */}
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold mb-6 flex items-center gap-3">
            <FaHeart className="text-red-500" />
            <span>Sản phẩm yêu thích</span>
          </h1>

          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default LikePage;
