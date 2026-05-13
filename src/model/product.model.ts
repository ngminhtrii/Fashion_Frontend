import type { Brand } from "./brand.model";
import type { Category } from "./category.model";

export interface Product {
  id: string;
  productCode?: number;
  productCodeDisplay?: string;
  productId?: string;
  categoryId: string;
  brandId: string;
  name: string;
  slug: string;
  description: string;
  images?: Array<{
    url: string;
    publicId: string;
    isMain: boolean;
    displayOrder: number;
  }>;
  category?: Pick<Category, "id" | "name" | "slug" | "type">;
  brand?: Pick<Brand, "id" | "name" | "slug" | "logoUrl">;
  variants: string[];
  totalQuantity?: number;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  isActive?: boolean;
  rating: number;
  numReviews?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  deletedById?: string | null;

  price?: number;
  originalPrice?: number;
  discountPercent?: number;
  hasDiscount?: boolean;
  maxDiscountPercent?: number;
  mainImage?: string;
  totalInventory?: number;
  variantSummary?: {
    total: number;
    active: number;
    colors: string[];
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
