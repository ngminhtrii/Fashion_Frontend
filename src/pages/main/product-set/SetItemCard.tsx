import React from "react";
import { Link } from "react-router-dom";
import type { ProductSetItemDetail } from "../../../models/product-set.model";
import type { SetItemSelection } from "./set-item-selection.types";

type VariantLike = {
  id?: string;
  price?: number;
  percentDiscount?: number;
  color?: { id?: string; name?: string; code?: string | null };
  sizes?: Array<{
    size?: { id?: string; value?: number | string };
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
  onChangeSize: (sizeId: string) => void;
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
  onAddSingle,
  addingSingle,
}) => {
  const activeVariant =
    variants.find((v) => v.id === selection.variantId) ?? variants[0];
  const image =
    activeVariant?.images?.find((i) => i.isMain)?.url ||
    activeVariant?.images?.[0]?.url ||
    item.product?.mainImage ||
    item.product?.images?.[0]?.url ||
    "";

  const slug = item.product?.slug;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex gap-4">
        <label className="mt-1 flex shrink-0 items-start">
          <input
            type="checkbox"
            checked={selection.selected}
            onChange={(e) => onToggleSelected(e.target.checked)}
            className="mt-1 h-4 w-4"
          />
        </label>

        <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          {image ? (
            <img
              src={image}
              alt={selection.productName}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            {item.roleLabel ? (
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {item.roleLabel}
              </span>
            ) : null}
          </div>

          {item.product?.brand?.name ? (
            <p className="mb-1 text-sm font-medium text-slate-500">
              {item.product.brand.name}
            </p>
          ) : null}

          <h3 className="truncate text-base font-semibold text-slate-900">
            {selection.productName}
          </h3>

          {slug ? (
            <Link
              to={`/product/${slug}`}
              className="text-sm text-slate-500 underline-offset-2 hover:underline"
            >
              Xem chi tiết
            </Link>
          ) : null}

          <p className="mt-2 text-base font-bold text-slate-900">
            {selection.unitPrice.toLocaleString("vi-VN")}đ
          </p>

          <div className="mt-3 space-y-2">
            <div>
              <p className="mb-1 text-xs font-medium text-slate-500">Màu</p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => v.id && onChangeVariant(v.id)}
                    className={`rounded-full border px-3 py-1 text-xs ${
                      selection.variantId === v.id
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 text-slate-700"
                    }`}
                  >
                    {v.color?.name || "Màu"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium text-slate-500">Size</p>
              <div className="flex flex-wrap gap-2">
                {(activeVariant?.sizes || []).map((s) => {
                  const sizeId = s.size?.id || "";
                  const out = (s.quantity ?? 0) <= 0;
                  return (
                    <button
                      key={sizeId}
                      type="button"
                      disabled={out}
                      onClick={() => onChangeSize(sizeId)}
                      className={`min-w-10 rounded-lg border px-2.5 py-1.5 text-xs ${
                        selection.sizeId === sizeId
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 text-slate-700"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      {s.size?.value}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onAddSingle}
            disabled={
              addingSingle || !selection.variantId || !selection.sizeId
            }
            className="mt-3 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            {addingSingle ? "Đang thêm..." : "Thêm món này vào giỏ"}
          </button>
        </div>
      </div>
    </article>
  );
};

export default SetItemCard;
