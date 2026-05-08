export interface VariantSize {
  size: string;
  quantity: number;
  sku?: string;
  isSizeAvailable?: boolean;
}

export interface VariantImage {
  url: string;
  public_id: string;
  is_main: boolean;
  display_order?: number;
}

export interface Variant {
  _id?: string;
  variant_id: string;
  product_id: string;
  product?:
    | {
        _id?: string;
        product_id?: string;
        name?: string;
      }
    | string;
  images: VariantImage[];
  price: number;
  cost_price?: number;
  costPrice?: number;
  percent_discount?: number;
  percentDiscount?: number;
  price_final?: number;
  profit: number;
  profit_percentage?: number;
  color_id: string;
  color?:
    | {
        _id?: string;
        color_id?: string;
        name?: string;
      }
    | string;
  sizes: VariantSize[];
  is_active?: boolean;
  deleted_at?: string | null;
  deleted_by_id?: string | null;
  created_at?: string;
  updated_at?: string;
}
