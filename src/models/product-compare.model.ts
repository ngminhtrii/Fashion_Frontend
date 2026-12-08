export interface CompareColor {
  name: string;
  code: string | null;
}

export interface CompareProductView {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  brandName: string;
  categoryName: string;
  categoryType: string;
  minSalePrice: number | null;
  maxSalePrice: number | null;
  maxDiscountPercent: number;
  rating: number;
  numReviews: number;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock" | string;
  colors: CompareColor[];
}

export interface CompareSpec {
  key: string;
  label: string;
  values: string[];
  bestIndexes: number[];
}

export interface CompareResult {
  categoryType: string;
  products: CompareProductView[];
  specs: CompareSpec[];
}

export interface CompareCandidate {
  id: string;
  name: string;
  slug: string;
  categoryType: string;
  categoryName: string;
  imageUrl: string | null;
}

export interface CompareApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const COMPARE_SEPARATOR = "-vs-";

export const parseComparePair = (pair: string | undefined): string[] => {
  if (!pair) return [];
  return decodeURIComponent(pair)
    .split(COMPARE_SEPARATOR)
    .map((slug) => slug.trim())
    .filter(Boolean);
};

export const buildComparePath = (slugs: string[]) =>
  `/compare/${slugs.join(COMPARE_SEPARATOR)}`;
