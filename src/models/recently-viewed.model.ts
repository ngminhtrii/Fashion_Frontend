import type { Product } from "./product.model";

export interface RecentlyViewedItem {
  id: string;
  viewedAt: string;
  product: Product;
}
