import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaEye, FaTrash } from "react-icons/fa";
import recentlyViewedApi, {
  recentlyViewedItemsFromListResponse,
} from "../../../repositories/recently-viewed.repository";
import type { RecentlyViewedItem } from "../../../models/recently-viewed.model";
import type { RecentlyViewedRange } from "../../../models/response/recently-viewed-api-response.model";
import { useAuth } from "../../../hooks/useAuth";
import ProductCard from "../product/ProductCard";
import Sidebar from "../user/components/Sidebar";

const FILTERS: { id: RecentlyViewedRange; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "today", label: "Hôm nay" },
  { id: "week", label: "Tuần này" },
];

const formatViewedAt = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ViewedProductsPage: React.FC = () => {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);
  const [range, setRange] = useState<RecentlyViewedRange>("all");
  const [loading, setLoading] = useState(true);
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const fetchItems = async () => {
      try {
        setLoading(true);
        const response = await recentlyViewedApi.getList(range);
        if (response.data?.success) {
          setItems(recentlyViewedItemsFromListResponse(response.data));
        } else {
          toast.error("Không thể tải sản phẩm đã xem");
        }
      } catch {
        toast.error("Không thể tải sản phẩm đã xem");
      } finally {
        setLoading(false);
      }
    };

    void fetchItems();
  }, [isAuthenticated, navigate, range]);

  const removeProduct = async (productId: string) => {
    if (removingItems.has(productId)) return;
    setRemovingItems((prev) => new Set(prev).add(productId));
    try {
      const response = await recentlyViewedApi.remove(productId);
      if (response.data && response.data.success) {
        setItems((prev) => prev.filter((item) => item.product.id !== productId));
        toast.success("Đã xóa khỏi sản phẩm đã xem");
      } else {
        toast.error("Xóa sản phẩm đã xem thất bại");
      }
    } catch {
      toast.error("Xóa sản phẩm đã xem thất bại");
    } finally {
      setRemovingItems((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const emptyMessage =
    range === "today"
      ? "Bạn chưa xem sản phẩm nào hôm nay"
      : range === "week"
        ? "Bạn chưa xem sản phẩm nào trong tuần này"
        : "Bạn chưa xem sản phẩm nào trong 30 ngày gần đây";

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm">
          <div className="text-6xl text-blue-200 mb-4 flex justify-center">
            <FaEye />
          </div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">
            Chưa có sản phẩm đã xem
          </h2>
          <p className="text-gray-500 mb-6">{emptyMessage}</p>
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
        {items.map((item) => (
          <div key={item.id} className="relative">
            <p className="mb-2 text-xs text-gray-500">
              Đã xem {formatViewedAt(item.viewedAt)}
            </p>
            <ProductCard
              product={item.product}
              onClick={() =>
                navigate(`/product/${item.product.slug || item.product.id}`)
              }
            />
            <button
              onClick={(event) => {
                event.stopPropagation();
                void removeProduct(item.product.id);
              }}
              disabled={removingItems.has(item.product.id)}
              className="absolute bottom-2 right-2 z-10 bg-white p-3 rounded-full shadow-lg hover:bg-red-100 transition-colors"
              title="Xóa khỏi sản phẩm đã xem"
            >
              {removingItems.has(item.product.id) ? (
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
        <Sidebar />
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold mb-6">Sản phẩm đã xem</h1>
          <div className="mb-6 flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setRange(filter.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  range === filter.id
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-blue-50"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default ViewedProductsPage;
