export interface CartVariantColor {
  name: string;
  code: string;
}

export interface CartProductSummary {
  id: string;
  slug?: string;
  name?: string;
}

export interface CartVariantSummary {
  id: string;
  color: CartVariantColor;
  price: number;
  priceFinal: number;
  percentDiscount?: number;
  product?: CartProductSummary;
}

export interface CartSizeSummary {
  id: string;
  value: string | number;
  description?: string;
}

export interface CartItem {
  id: string;
  variant: CartVariantSummary;
  size: CartSizeSummary;
  quantity: number;
  price: number;
  productName: string;
  image: string;
  isSelected: boolean;
  isAvailable: boolean;
  unavailableReason?: string;
}

export interface CartPreviewLineItem {
  productName: string;
  color: { name: string; code: string };
  sizeValue: string | number;
  price: number;
  quantity: number;
  image: string;
  totalPrice: number;
}

export interface Cart {
  id: string;
  userId: string;
  cartItems: CartItem[];
  totalQuantity: number;
  totalPrice: number;
  subTotal?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CartData = Cart;
