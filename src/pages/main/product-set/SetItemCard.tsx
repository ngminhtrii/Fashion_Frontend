import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaRegStar, FaStar } from "react-icons/fa";
import type { ProductSetItemDetail } from "../../../models/product-set.model";
import {
  getFilledStarCount,
  getProductRatingStats,
} from "../../../utils/product-rating.util";
import type { SetItemSelection } from "./set-item-selection.types";

type VariantLike = {
  id?: string;
  price?: number;
  priceFinal?: number;
  percentDiscount?: number;
  color?: {
    id?: string;
    name?: string;
    code?: string | null;
    type?: string;
    colors?: string[] | null;
  };
  sizes?: Array<{
    size?: { id?: string; value?: number | string; description?: string };
    quantity?: number;
  }>;
  images?: Array<{ url?: string; isMain?: boolean }>;
};

type Props = {
  item: ProductSetItemDetail;
  selection: SetItemSelection;
  variants: VariantLike[];
  onToggleSelected: (selected: boolean) => void;
  onChangeVariant: (variantId: string) => void;
  onChangeSize: (sizeId: string, stock: number) => void;
  onChangeQuantity: (quantity: number) => void;
  onAddSingle: () => void;
  addingSingle?: boolean;
};

const SetItemCard: React.FC<Props> = ({
  item,
  selection,
  variants,
  onToggleSelected,
  onChangeVariant,
  onChangeSize,
  onChangeQuantity,
  onAddSingle,
  addingSingle,
}) => {
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const activeVariant =
    variants.find((v) => v.id === selection.variantId) ?? variants[0];
  const selectedSize = activeVariant?.sizes?.find(
    (size) => size.size?.id === selection.sizeId,
  );
  const availableStock = selectedSize?.quantity ?? 0;
  const originalUnitPrice = Number(activeVariant?.price);
  const discountPercent = Number(activeVariant?.percentDiscount ?? 0);
  const hasDiscount =
    Number.isFinite(originalUnitPrice) &&
    originalUnitPrice > selection.unitPrice;
  const productRating = item.product
    ? getProductRatingStats(item.product)
    : null;
  const filledStars = productRating
    ? getFilledStarCount(productRating.averageRating)
    : 0;
  const image =
    activeVariant?.images?.find((i) => i.isMain)?.url ||
    activeVariant?.images?.[0]?.url ||
    item.product?.mainImage ||
    item.product?.images?.[0]?.url ||
    "";

  const slug = item.product?.slug;

  return (
    <article
      className={`rounded-xl border bg-white p-3 transition-colors sm:p-3.5 ${
        selection.selected
          ? "border-slate-300"
          : "border-slate-200 opacity-80"
      }`}
    >
      <div className="flex items-start gap-3">
        <label className="mt-7 shrink-0 cursor-pointer">
          <input
            type="checkbox"
            checked={selection.selected}
            onChange={(e) => onToggleSelected(e.target.checked)}
            aria-label={`Chọn ${selection.productName}`}
            className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
          />
        </label>

        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:h-20 sm:w-20">
          {image ? (
            <img
              src={image}
              alt={selection.productName}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-slate-400">
              Chưa có ảnh
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                {selection.productName}
              </h3>
              {item.product?.brand?.name || item.product?.category?.name ? (
                <p className="truncate text-[11px] text-slate-500">
                  {[item.product?.brand?.name, item.product?.category?.name]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
              {productRating && productRating.hasRatingData ? (
                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                  <span className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) =>
                      star <= filledStars ? (
                        <FaStar key={star} aria-hidden />
                      ) : (
                        <FaRegStar key={star} aria-hidden />
                      ),
                    )}
                  </span>
                  <span>
                    {productRating.averageRating.toFixed(1)} (
                    {productRating.reviewCount})
                  </span>
                </div>
              ) : null}
              {slug ? (
                <Link
                  to={`/product/${slug}`}
                  className="text-xs text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline"
                >
                  Xem chi tiết
                </Link>
              ) : null}
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-slate-900">
                {selection.unitPrice.toLocaleString("vi-VN")}đ
              </p>
              {hasDiscount ? (
                <div className="flex items-center justify-end gap-1">
                  <span className="text-[10px] text-slate-400 line-through">
                    {originalUnitPrice.toLocaleString("vi-VN")}đ
                  </span>
                  {discountPercent > 0 ? (
                    <span className="text-[10px] font-medium text-red-600">
                      -{discountPercent}%
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="mb-1 text-[11px] text-slate-500">
                Màu sắc: {activeVariant?.color?.name || "Chưa chọn"}
              </p>
              {variants.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {variants.map((v) => {
                    const variantImage =
                      v.images?.find((variantImg) => variantImg.isMain)?.url ||
                      v.images?.[0]?.url;
                    const selected = selection.variantId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => v.id && onChangeVariant(v.id)}
                        aria-label={`Chọn màu ${v.color?.name || "màu"}`}
                        aria-pressed={selected}
                        title={v.color?.name || "Màu"}
                        className={`h-7 w-7 rounded-full border-2 p-0.5 transition-colors ${
                          selected
                            ? "border-slate-900"
                            : "border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        {variantImage ? (
                          <img
                            src={variantImage}
                            alt=""
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden
                            className="block h-full w-full rounded-full border border-slate-200"
                            style={{
                              background:
                                v.color?.type === "gradient"
                                  ? `linear-gradient(90deg, ${v.color.colors?.[0] || "#fff"} 50%, ${v.color.colors?.[1] || "#d1d5db"} 50%)`
                                  : v.color?.code || "#d1d5db",
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">Chưa có màu</p>
              )}
            </div>

            <div>
              <p className="mb-1 text-[11px] text-slate-500">Kích cỡ:</p>
              {activeVariant?.sizes?.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {activeVariant.sizes.map((s) => {
                    const sizeId = s.size?.id || "";
                    const out = (s.quantity ?? 0) <= 0;
                    return (
                      <button
                        key={sizeId}
                        type="button"
                        disabled={out}
                        onClick={() =>
                          onChangeSize(sizeId, s.quantity ?? 0)
                        }
                        aria-pressed={selection.sizeId === sizeId}
                        className={`min-w-7 rounded-md border px-2 py-1 text-[11px] transition-colors ${
                          selection.sizeId === sizeId
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 text-slate-700 hover:border-slate-400"
                        } disabled:cursor-not-allowed disabled:opacity-40`}
                      >
                        {s.size?.value}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">Hết kích cỡ</p>
              )}
              {selectedSize?.size?.description ? (
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((visible) => !visible)}
                  className="mt-1 text-[11px] text-blue-700 underline-offset-2 hover:underline"
                >
                  {showSizeGuide ? "Ẩn hướng dẫn size" : "Hướng dẫn chọn size"}
                </button>
              ) : null}
            </div>
          </div>

          {showSizeGuide && selectedSize?.size?.description ? (
            <p className="mt-2 rounded-md bg-blue-50 px-2.5 py-2 text-[11px] leading-4 text-blue-800">
              Size {selectedSize.size.value}: {selectedSize.size.description}
            </p>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-[11px] text-slate-500">Số lượng</span>
              <button
                type="button"
                onClick={() =>
                  onChangeQuantity(Math.max(1, selection.quantity - 1))
                }
                disabled={!selection.selected || selection.quantity <= 1}
                aria-label={`Giảm số lượng ${selection.productName}`}
                className="h-6 w-6 rounded border border-slate-300 text-sm leading-none text-slate-700 disabled:opacity-40"
              >
                −
              </button>
              <span className="min-w-5 text-center text-xs font-medium text-slate-800">
                {selection.quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeQuantity(
                    Math.min(availableStock, selection.quantity + 1),
                  )
                }
                disabled={
                  !selection.selected || selection.quantity >= availableStock
                }
                aria-label={`Tăng số lượng ${selection.productName}`}
                className="h-6 w-6 rounded border border-slate-300 text-sm leading-none text-slate-700 disabled:opacity-40"
              >
                +
              </button>
            </div>
            <p
              className={`text-[11px] ${
                availableStock > 0 ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {selectedSize
                ? availableStock > 0
                  ? `Còn ${availableStock}`
                  : "Hết hàng"
                : "Chọn kích cỡ"}
            </p>
          </div>

          <button
            type="button"
            onClick={onAddSingle}
            disabled={
              addingSingle ||
              !selection.variantId ||
              !selection.sizeId ||
              selection.quantity > availableStock
            }
            className="mt-2 text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addingSingle ? "Đang thêm..." : "Thêm riêng món này"}
          </button>
        </div>
      </div>
    </article>
  );
};

export default SetItemCard;
