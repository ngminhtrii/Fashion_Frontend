import type { Brand } from "./brand.model";
import type { Category } from "./category.model";

export interface ProductImage {
  url: string;
  publicId: string;
  isMain: boolean;
  displayOrder: number;
  alt?: string;
}

export interface Product {
  id: string;
  productCode?: number;
  productCodeDisplay?: string;
  productId?: string;
  categoryId?: string;
  brandId?: string;
  name: string;
  slug?: string;
  description?: string;
  images?: ProductImage[];
  category?: Pick<Category, "id" | "name" | "slug" | "type">;
  brand?: Pick<Brand, "id" | "name" | "slug" | "logoUrl" | "logoPublicId"> & {
    logo?: { url: string; publicId: string };
  };
  variants?: unknown[];
  totalQuantity?: number;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  isActive?: boolean;
  rating?: number;
  numReviews?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  deletedById?: string | null;
  deletedBy?: string | { id: string; name?: string } | null;

  price?: number;
  originalPrice?: number;
  discountPercent?: number;
  hasDiscount?: boolean;
  maxDiscountPercent?: number;
  mainImage?: string;
  totalInventory?: number;
  isNew?: boolean;
  salePercentage?: number;
  priceRange?: {
    min: number | null;
    max: number | null;
    isSinglePrice?: boolean;
  };
  variantSummary?: {
    total: number;
    active: number;
    colors: unknown[];
    colorCount: number;
    sizeCount: number;
    priceRange: {
      min: number | null;
      max: number | null;
      isSinglePrice: boolean;
    };
    discount: {
      hasDiscount: boolean;
      maxPercent: number;
    };
  };
}
