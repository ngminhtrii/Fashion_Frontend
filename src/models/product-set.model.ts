import type { Product } from "./product.model";
import type { ProductSetSaleStatus } from "../constants/product-set-status";

export interface ProductSetItemInput {
  productId: string;
  defaultVariantId?: string | null;
  roleLabel?: string | null;
  isRequired?: boolean;
  displayOrder?: number;
}

export type ProductSetImageSourceType = "upload" | "product" | "variant";

export interface ProductSetImage {
  id: string;
  sourceType: ProductSetImageSourceType;
  url: string;
  publicId: string | null;
  productId: string | null;
  productImageId: string | null;
  variantImageId: string | null;
  isVisible: boolean;
  displayOrder: number;
}

export interface ProductSetSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  isActive: boolean;
  saleStatus: ProductSetSaleStatus;
  displayOrder: number;
  itemCount: number;
  totalPrice?: number;
  priceRange?: {
    min: number | null;
    max: number | null;
    isSinglePrice?: boolean;
  };
  brandNames?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductSetItemDetail {
  id: string;
  productId: string;
  defaultVariantId: string | null;
  roleLabel: string | null;
  isRequired: boolean;
  displayOrder: number;
  product: Product | null;
}

export interface ProductSetDetail extends ProductSetSummary {
  items: ProductSetItemDetail[];
  images: ProductSetImage[];
}

export interface CreateProductSetRequest {
  name: string;
  description?: string | null;
  saleStatus?: ProductSetSaleStatus;
  displayOrder?: number;
  items: ProductSetItemInput[];
}

export type UpdateProductSetRequest = Partial<CreateProductSetRequest>;
