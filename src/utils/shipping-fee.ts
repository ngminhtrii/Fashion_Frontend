/** Khớp Fashion_Backend/src/common/constants/order.constants.ts */
export const DEFAULT_SHIPPING_FEE = 30_000;
export const FREE_SHIPPING_MIN_ORDER = 399_000;

export const calcShippingFee = (subTotal: number): number =>
  subTotal >= FREE_SHIPPING_MIN_ORDER ? 0 : DEFAULT_SHIPPING_FEE;
