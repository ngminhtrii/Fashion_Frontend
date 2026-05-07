import type { CategoryType } from "../services/mockAdminData";

export type { CategoryType };

export interface ProductAttributes {
  colors?: Array<{
    color_id: string;
    name: string;
    code: string;
    type: "solid" | "half";
    colors?: string[];
  }>;
  sizes?: Array<{
    size_id: string;
    value: string | number;
    description?: string;
    type?: CategoryType;
  }>;
  price_range?: {
    min: number;
    max: number;
  };
  inventory_matrix?: {
    summary?: {
      total: number;
    };
  };
}

export interface ProductVariants {
  [key: string]: {
    variant_id: string;
    sizes?: Array<{
      size_id: string;
      size_value?: string | number;
      quantity: number;
      description?: string;
    }>;
    price?: number;
    price_final?: number;
    percent_discount?: number;
  };
}

export interface ProductImages {
  [key: string]: Array<{
    url: string;
    alt?: string;
  }>;
}

export interface Variant {
  variant_id: string;
  product_id: string;
  product:
    | {
        product_id: string;
        name: string;
      }
    | string;
  color_id: string;
  color:
    | {
        color_id: string;
        name: string;
        code?: string;
        type: "solid" | "half";
        colors?: string[];
      }
    | string;
  price: number;
  cost_price?: number;
  percent_discount?: number;
  price_final?: number;
  profit?: number;
  // gender đã bị loại bỏ – shop thời trang nam, mặc định tất cả là nam
  sizes: Array<{
    variant_size_id?: string;
    size:
      | {
          size_id: string;
          value: string | number;
          description?: string;
          type?: CategoryType;
        }
      | string;
    quantity: number;
  }>;
  is_active?: boolean;
  deleted_at?: Date | string | null;
  images?: Array<{
    variant_image_id: string;
    url: string;
    is_main: boolean;
    display_order: number;
  }>;
}
