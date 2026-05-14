import type { Product } from "../product.model";

export interface ProductListApiResponse {
  success?: boolean;
  message?: string;
  data?: Product | Product[];
  products?: Product[];
  product?: Product;
}
