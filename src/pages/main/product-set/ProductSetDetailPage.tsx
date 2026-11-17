import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../../hooks/useAuth";
import { cartApi } from "../../../repositories/cart.repository";
import { productSetApi } from "../../../repositories/product-set.repository";
import { notifyCartUpdated } from "../../../utils/cartEvents";
import type { ProductSetDetail } from "../../../models/product-set.model";
import SetItemCard from "./SetItemCard";
import ProductSetGallery from "./ProductSetGallery";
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

  const {
    selections,
    updateItem,
    changeVariant,
    selectedLines,
    totalPrice,
    canAddSelected,
    requiredMissing,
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

  const requireLogin = () => {
    if (isAuthenticated) return true;
    toast.error("Vui lòng đăng nhập để thêm vào giỏ");
    navigate("/login");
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

  const handleAddSelected = async (mode: "selected" | "full") => {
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

    if (mode === "full" && requiredMissing) {
      toast.error("Vui lòng chọn đủ màu/size cho các món bắt buộc");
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
        mode === "full"
          ? "Đã thêm cả set vào giỏ hàng"
          : `Đã thêm ${lines.length} sản phẩm vào giỏ`,
      );
      navigate("/cart");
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <ProductSetGallery
          images={set.images || []}
          fallbackCoverUrl={set.coverImageUrl}
          alt={set.name}
        />

        <div>
          <p className="text-sm uppercase tracking-wide text-slate-500">
            SET đồ
          </p>
          {set.brandNames ? (
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {set.brandNames}
            </p>
          ) : null}
          <h1 className="mt-1 text-3xl font-bold text-foreground">{set.name}</h1>
          {set.description ? (
            <p className="mt-3 text-muted-foreground">{set.description}</p>
          ) : null}

          <p className="mt-6 text-2xl font-semibold text-foreground">
            {totalPrice.toLocaleString("vi-VN")}đ
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({selectedLines.length} món đã chọn)
            </span>
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={addingBatch || !canAddSelected || !selectedLines.length}
              onClick={() => void handleAddSelected("selected")}
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              {addingBatch ? "Đang thêm..." : "Thêm các món đã chọn"}
            </button>
            <button
              type="button"
              disabled={addingBatch || requiredMissing}
              onClick={() => void handleAddSelected("full")}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-900 disabled:opacity-40"
            >
              Thêm cả set vào giỏ
            </button>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          Sản phẩm trong set ({set.items.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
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
                onChangeSize={(sizeId) => updateItem(item.id, { sizeId })}
                onAddSingle={() => void handleAddSingle(item.id)}
                addingSingle={addingItemId === item.id}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ProductSetDetailPage;
