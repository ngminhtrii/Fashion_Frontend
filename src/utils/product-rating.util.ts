import type { Product } from "../models/product.model";

function toRatingNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function toReviewCount(value: unknown): number {
  const n = toRatingNumber(value);
  return Math.max(0, Math.floor(n));
}

export function getProductRatingStats(
  product: Pick<Product, "averageRating" | "reviewCount" | "rating" | "numReviews">,
) {
  const averageRating = toRatingNumber(
    product.averageRating ?? product.rating ?? 0,
  );
  const reviewCount = toReviewCount(
    product.reviewCount ?? product.numReviews ?? 0,
  );
  const hasRatingData = reviewCount > 0 && averageRating > 0;

  return { averageRating, reviewCount, hasRatingData };
}

export function getFilledStarCount(averageRating: number): number {
  return Math.min(5, Math.max(0, Math.round(averageRating)));
}
