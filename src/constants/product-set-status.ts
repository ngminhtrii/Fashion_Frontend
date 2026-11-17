export const PRODUCT_SET_SALE_STATUS = {
  SELLING: "selling",
  PAUSED: "paused",
  STOPPED: "stopped",
} as const;

export type ProductSetSaleStatus =
  (typeof PRODUCT_SET_SALE_STATUS)[keyof typeof PRODUCT_SET_SALE_STATUS];

export const PRODUCT_SET_SALE_STATUS_LABEL: Record<
  ProductSetSaleStatus,
  string
> = {
  selling: "Đang bán",
  paused: "Tạm ngừng",
  stopped: "Ngừng bán",
};

export const PRODUCT_SET_SALE_STATUS_OPTIONS: Array<{
  value: ProductSetSaleStatus;
  label: string;
}> = [
  { value: "selling", label: "Đang bán" },
  { value: "paused", label: "Tạm ngừng" },
  { value: "stopped", label: "Ngừng bán" },
];
