import type { Product } from "../models/product.model";

/** Map API product shape (incl. AI recommendations) for ProductCard. */
export const normalizeAiProduct = (raw: Product): Product => {
  const images = Array.isArray(raw.images) ? raw.images : [];
  const mainFromImages =
    images.find((img) => img.isMain)?.url ?? images[0]?.url ?? undefined;

  const priceRange = raw.variantSummary?.priceRange ?? raw.priceRange;

  return {
    ...raw,
    mainImage: raw.mainImage ?? mainFromImages,
    priceRange: priceRange
      ? {
          min: priceRange.min ?? raw.price ?? 0,
          max: priceRange.max ?? raw.price ?? priceRange.min ?? 0,
          isSinglePrice: priceRange.isSinglePrice,
        }
      : raw.priceRange,
    hasDiscount:
      raw.hasDiscount ?? raw.variantSummary?.discount?.hasDiscount ?? false,
    rating: raw.rating ?? raw.averageRating,
    numReviews: raw.numReviews ?? raw.reviewCount,
  };
};

export const normalizeAiProducts = (items: Product[]): Product[] =>
  items.map(normalizeAiProduct);

/** Alias for public product list cards (same field normalization as AI payloads). */
export const normalizeListProducts = normalizeAiProducts;
