export interface CreateOrderRequest {
  addressId: string;
  paymentMethod: "cod" | "vnpay";
  note?: string;
  couponCode?: string;
}
