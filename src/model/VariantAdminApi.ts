import type { CategoryType } from "../services/mockAdminData";

/**
 * Biến thể theo payload API admin (danh sách / form),
 * khác `model/Variant.ts` (shape gần MongoDB / trang chi tiết).
 */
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
