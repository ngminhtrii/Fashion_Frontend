import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../../hooks/useAuth";
import { cartApi } from "../../../repositories/cart.repository";
import { productPublicService } from "../../../repositories/product.repository";
import { productSetApi } from "../../../repositories/product-set.repository";
import { parseApiList } from "../../../utils/apiList";
import { notifyCartUpdated } from "../../../utils/cartEvents";
import type { ProductSetDetail } from "../../../models/product-set.model";
import type { Product } from "../../../models/product.model";
import ProductCard from "../product/ProductCard";
import SetItemCard from "./SetItemCard";
import ProductSetGallery from "./ProductSetGallery";
import ProductSetInfo from "./ProductSetInfo";
import { useSetItemSelections } from "./useSetItemSelections";

const ProductSetDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [set, setSet] = useState<ProductSetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingBatch, setAddingBatch] = useState(false);
  const [addingItemId, setAddingItemId] = useState<string | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);
  const [relatedError, setRelatedError] = useState<string | null>(null);

  const {
    selections,
    updateItem,
    changeVariant,
    selectedLines,
    totalPrice,
    originalTotalPrice,
    canAddSelected,
    canAddFullSet,
    getVariants,
  } = useSetItemSelections(set);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const load = async () => {
      if (!slug) {
        setError("Không tìm thấy set");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const detail = await productSetApi.getBySlug(slug);
        if (!detail) throw new Error("not found");
        setSet(detail);
      } catch {
        setSet(null);
        setError("Không tìm thấy SET đồ");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    if (!set) {
      setRelatedProducts([]);
      setRelatedError(null);
      setLoadingRelated(false);
      return () => {
        cancelled = true;
      };
    }

    const categoryIds = [
      ...new Set(
        set.items
          .map((item) => item.product?.category?.id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const excludedIds = new Set(set.items.map((item) => item.productId));
    if (!categoryIds.length) {
      setRelatedProducts([]);
      setRelatedError(null);
      setLoadingRelated(false);
      return () => {
        cancelled = true;
      };
    }

    const loadRelated = async () => {
      setLoadingRelated(true);
      setRelatedError(null);
      try {
        const responses = await Promise.all(
          categoryIds.map((category) =>
            productPublicService.getProducts({
              category,
              limit: 8,
              sort: "newest",
            }),
          ),
        );
        const seen = new Set<string>();
        const related = responses
          .flatMap((response) => parseApiList<Product>(response.data))
          .filter((product) => {
            if (
              !product.id ||
              excludedIds.has(product.id) ||
              seen.has(product.id)
            ) {
              return false;
            }
            seen.add(product.id);
            return true;
          })
          .slice(0, 10);
        if (!cancelled) setRelatedProducts(related);
      } catch {
        if (!cancelled) {
          setRelatedProducts([]);
          setRelatedError("Không tải được sản phẩm liên quan.");
        }
      } finally {
        if (!cancelled) setLoadingRelated(false);
      }
    };
    void loadRelated();

    return () => {
      cancelled = true;
    };
  }, [set]);

  const requireLogin = () => {
    if (isAuthenticated) return true;
    toast.error("Vui lòng đăng nhập để thêm vào giỏ");
    navigate(
      `/login?returnUrl=${encodeURIComponent(window.location.pathname)}`,
    );
    return false;
  };

  const handleAddSingle = async (itemId: string) => {
    if (!requireLogin()) return;
    const line = selections[itemId];
    if (!line?.variantId || !line.sizeId) {
      toast.error("Vui lòng chọn màu và size");
      return;
    }
    setAddingItemId(itemId);
    try {
      await cartApi.addToCart({
        variantId: line.variantId,
        sizeId: line.sizeId,
        quantity: line.quantity,
      });
      notifyCartUpdated();
      toast.success(`Đã thêm "${line.productName}" vào giỏ`);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể thêm vào giỏ";
      toast.error(message);
    } finally {
      setAddingItemId(null);
    }
  };

  const handleAddSelected = async (
    mode: "selected" | "full",
    buyNow = false,
  ) => {
    if (!requireLogin() || !set) return;

    const lines =
      mode === "full"
        ? set.items
            .map((item) => selections[item.id])
            .filter(Boolean)
        : selectedLines;

    if (!lines.length) {
      toast.error("Chưa chọn sản phẩm nào");
      return;
    }

    if (mode === "full" && !canAddFullSet) {
      toast.error("Vui lòng chọn màu, size còn hàng cho toàn bộ set");
      return;
    }

    if (mode === "selected" && !canAddSelected) {
      toast.error("Kiểm tra lại màu, size và số lượng các món đã chọn");
      return;
    }

    if (!lines.every((l) => l.variantId && l.sizeId)) {
      toast.error("Vui lòng chọn màu và size cho từng món");
      return;
    }

    setAddingBatch(true);
    try {
      await cartApi.addToCartBatch(
        lines.map((l) => ({
          variantId: l.variantId,
          sizeId: l.sizeId,
          quantity: l.quantity,
        })),
      );
      notifyCartUpdated();
      toast.success(
        buyNow
          ? "Đã thêm sản phẩm vào giỏ, chuyển đến thanh toán"
          : mode === "full"
            ? "Đã thêm cả set vào giỏ hàng"
            : `Đã thêm ${lines.length} sản phẩm vào giỏ`,
      );
      navigate(buyNow ? "/cart?checkout=true" : "/cart");
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể thêm set vào giỏ";
      toast.error(message);
    } finally {
      setAddingBatch(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-slate-500">Đang tải...</p>
      </div>
    );
  }

  if (error || !set) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <p className="text-red-600">{error || "Không tìm thấy SET đồ"}</p>
        <Link to="/sets" className="text-sm underline">
          Xem tất cả SET đồ
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <nav aria-label="Điều hướng" className="mb-6 text-sm text-slate-500">
        <Link to="/" className="hover:text-slate-900">
          Trang chủ
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <Link to="/sets" className="hover:text-slate-900">
          SET đồ
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="text-slate-700">{set.name}</span>
      </nav>

      <section className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0">
          <ProductSetGallery
            images={set.images || []}
            fallbackCoverUrl={set.coverImageUrl}
            alt={set.name}
          />
        </div>

        <div className="min-w-0">
          <h1 className="mt-1.5 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
            {set.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-2xl font-bold text-slate-900">
              {totalPrice.toLocaleString("vi-VN")}đ
            </p>
            {originalTotalPrice > totalPrice ? (
              <>
                <span className="text-sm text-slate-400 line-through">
                  {originalTotalPrice.toLocaleString("vi-VN")}đ
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                  Tiết kiệm{" "}
                  {(originalTotalPrice - totalPrice).toLocaleString("vi-VN")}đ
                </span>
              </>
            ) : null}
          </div>

          <section className="mt-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
              Sản phẩm trong set ({set.items.length})
            </h2>
            <div className="space-y-3">
              {set.items.map((item) => {
                const selection = selections[item.id];
                if (!selection) return null;
                return (
                  <SetItemCard
                    key={item.id}
                    item={item}
                    selection={selection}
                    variants={getVariants(item)}
                    onToggleSelected={(selected) =>
                      updateItem(item.id, { selected })
                    }
                    onChangeVariant={(variantId) =>
                      changeVariant(item, variantId)
                    }
                    onChangeSize={(sizeId, stock) =>
                      updateItem(item.id, {
                        sizeId,
                        quantity: Math.min(
                          selection.quantity,
                          Math.max(stock, 1),
                        ),
                      })
                    }
                    onChangeQuantity={(quantity) =>
                      updateItem(item.id, { quantity })
                    }
                    onAddSingle={() => void handleAddSingle(item.id)}
                    addingSingle={addingItemId === item.id}
                  />
                );
              })}
            </div>
          </section>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Tạm tính ({selectedLines.length} món đã chọn)
              </p>
              <p className="text-lg font-bold text-slate-900">
                {totalPrice.toLocaleString("vi-VN")}đ
              </p>
            </div>
            {originalTotalPrice > totalPrice ? (
              <p className="mb-3 text-right text-xs text-slate-500">
                Giá gốc:{" "}
                <span className="line-through">
                  {originalTotalPrice.toLocaleString("vi-VN")}đ
                </span>
              </p>
            ) : null}
            <button
              type="button"
              disabled={addingBatch || !canAddSelected || !selectedLines.length}
              onClick={() => void handleAddSelected("selected")}
              className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {addingBatch
                ? "Đang thêm..."
                : `Thêm ${selectedLines.length} món đã chọn vào giỏ · ${totalPrice.toLocaleString("vi-VN")}đ`}
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={
                  addingBatch || !canAddSelected || !selectedLines.length
                }
                onClick={() => void handleAddSelected("selected", true)}
                className="rounded-full border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                Mua ngay
              </button>
              <button
                type="button"
                disabled={addingBatch || !canAddFullSet}
                onClick={() => void handleAddSelected("full")}
                className="rounded-full border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                Thêm cả set
              </button>
            </div>
          </div>
        </div>
      </section>

      <ProductSetInfo set={set} />

      {(loadingRelated || relatedError || relatedProducts.length > 0) && (
        <section className="mt-12 border-t border-slate-200 pt-8 sm:mt-16 sm:pt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Sản phẩm liên quan
            </h2>
            <span className="text-sm text-slate-500">
              {loadingRelated
                ? "Đang tải..."
                : `${relatedProducts.length} sản phẩm gợi ý`}
            </span>
          </div>

          {relatedError ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {relatedError}
            </p>
          ) : null}

          {loadingRelated ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-lg bg-slate-200" />
                  <div className="mt-3 space-y-2">
                    <div className="h-4 rounded bg-slate-200" />
                    <div className="h-4 w-2/3 rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : relatedProducts.length ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() =>
                    navigate(`/product/${product.slug || product.id}`)
                  }
                />
              ))}
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
};

export default ProductSetDetailPage;
