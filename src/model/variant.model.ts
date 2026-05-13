import type { CategoryType } from "../repositories/mock-admin-data.repository";

export interface VariantImageDto {
  id: string;
  variantId?: string;
  url: string;
  publicId?: string | null;
  isMain: boolean;
  displayOrder: number;
}

export interface VariantNestedSize {
  id: string;
  value: number;
  description?: string;
  type?: CategoryType | string;
  deletedAt?: string | null;
  deletedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VariantSizeRowDto {
  id: string;
  variantId?: string;
  sizeId: string;
  quantity: number;
  sku?: string | null;
  isSizeAvailable?: boolean;
  size: VariantNestedSize;
}

export interface VariantColorDto {
  id: string;
  name: string;
  code?: string | null;
  colors?: string[];
  type: "solid" | "half";
  deletedAt?: string | null;
  deletedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VariantAdmin {
  id: string;
  productId: string;
  colorId: string;
  price: number;
  costPrice?: number;
  percentDiscount?: number;
  isActive: boolean;
  deletedAt?: string | null;
  deletedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
  product?: string | { id?: string; name: string };
  color: VariantColorDto | string;
  sizes: VariantSizeRowDto[];
  images?: VariantImageDto[];
  priceFinal?: number;
  profit?: number;
}

export interface VariantSizeSimple {
  size: string;
  quantity: number;
  sku?: string;
  isSizeAvailable?: boolean;
}

export interface Variant {
  id: string;
  productId: string;
  product?: string | { id?: string; name?: string };
  images: VariantImageDto[];
  price: number;
  costPrice?: number;
  percentDiscount?: number;
  priceFinal?: number;
  profit: number;
  profitPercentage?: number;
  colorId: string;
  color?: VariantColorDto | string;
  sizes: VariantSizeSimple[];
  isActive?: boolean;
  deletedAt?: string | null;
  deletedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
