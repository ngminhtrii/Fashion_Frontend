export interface CartVariant {
  variant_id: string;
  color: {
    color_id: string;
    name: string;
    code: string;
    type: string;
  };
  price: number;
  price_final?: number;
  percent_discount?: number;
  product?: {
    product_id: string;
    name?: string;
  };
}

export interface CartSize {
  size_id: string;
  value: string | number;
  description?: string;
}

export interface CartItem {
  cart_item_id: string;
  product_name?: string;
  image: string;
  variant: CartVariant;
  size: CartSize;
  quantity: number;
  price: number;
  is_selected?: boolean;
  is_available?: boolean;
  unavailable_reason?: string;
}

export interface CartData {
  cart_id: string;
  user_id: string;
  cart_items: CartItem[];
  total_quantity?: number;
  sub_total?: number;
  created_at: string;
  updated_at: string;
}
