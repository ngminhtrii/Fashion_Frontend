export interface Category {
  category_id: string;
  name: string;
  slug?: string;
  type?: "clothing" | "footwear" | "headwear" | "bag" | "belt";
  description?: string;
  is_active?: boolean;
  deleted_at?: string | null;
  deleted_by_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Brand {
  brand_id: string;
  name: string;
  slug?: string;
  description?: string;
  logo_url?: string | null;
  logo_public_id?: string | null;
  is_active?: boolean;
  deleted_at?: string | null;
  deleted_by_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface VariantSize {
  size: string;
  quantity: number;
  sku?: string;
  isSizeAvailable?: boolean;
}

export interface Variant {
  variant_id: string;
  product_id: string;
  images: {
    url: string;
    public_id: string;
    is_main: boolean;
    display_order?: number;
  }[];
  price: number;
  cost_price?: number;
  percent_discount?: number;
  price_final?: number;
  profit: number;
  profit_percentage?: number;
  color_id: string;
  sizes: VariantSize[];
  is_active?: boolean;
  deleted_at?: string | null;
  deleted_by_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  product_id: string;
  category_id: string;
  brand_id: string;
  name: string;
  slug: string;
  description: string;
  images?: Array<{
    url: string;
    public_id: string;
    is_main: boolean;
    display_order: number;
  }>;
  category?: {
    category_id: string;
    name: string;
  };
  brand?: {
    brand_id: string;
    name: string;
    logo_url?: string | null;
    logo_public_id?: string | null;
  };
  variants: string[];
  total_quantity?: number;
  stock_status?: "in_stock" | "low_stock" | "out_of_stock";
  is_active?: boolean;
  rating: number;
  num_reviews?: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
  deleted_by_id?: string | null;

  price?: number;
  original_price?: number;
  discount_percent?: number;
  has_discount?: boolean;
  max_discount_percent?: number;
  main_image?: string;
  total_inventory?: number;
  variant_summary?: {
    total: number;
    active: number;
    colors: string[];
    color_count: number;
    size_count: number;
    price_range: {
      min: number | null;
      max: number | null;
      is_single_price: boolean;
    };
    discount: {
      has_discount: boolean;
      max_percent: number;
    };
  };
}
