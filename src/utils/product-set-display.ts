import type { ProductSetSummary } from "../models/product-set.model";

const toFiniteNumber = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

/** Format giá SET giống product: `min - max VND` hoặc một mức. */
export const formatProductSetPrice = (
  set: Pick<ProductSetSummary, "priceRange" | "totalPrice">,
): string => {
  const min =
    toFiniteNumber(set.priceRange?.min) ??
    toFiniteNumber(set.totalPrice) ??
    0;
  const max =
    toFiniteNumber(set.priceRange?.max) ??
    min;
  if (min <= 0 && max <= 0) return "-";
  if (set.priceRange?.isSinglePrice || min === max) {
    return `${min.toLocaleString("vi-VN")} VND`;
  }
  return `${min.toLocaleString("vi-VN")} - ${max.toLocaleString("vi-VN")} VND`;
};

export const formatProductSetPriceShort = (
  set: Pick<ProductSetSummary, "priceRange" | "totalPrice">,
): string => {
  const min =
    toFiniteNumber(set.priceRange?.min) ??
    toFiniteNumber(set.totalPrice) ??
    0;
  const max = toFiniteNumber(set.priceRange?.max) ?? min;
  if (min <= 0 && max <= 0) return "-";
  if (set.priceRange?.isSinglePrice || min === max) {
    return `${min.toLocaleString("vi-VN")}đ`;
  }
  return `${min.toLocaleString("vi-VN")} – ${max.toLocaleString("vi-VN")}đ`;
};
