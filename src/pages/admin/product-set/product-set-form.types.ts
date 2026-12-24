import type { ProductSetItemInput } from "../../../models/product-set.model";
import type { ProductSetSaleStatus } from "../../../constants/product-set-status";

export type ProductOption = {
  id: string;
  name: string;
  slug?: string;
  mainImage?: string;
  brandName?: string;
  categoryName?: string;
  price?: number;
};

export type SetFormState = {
  name: string;
  description: string;
  saleStatus: ProductSetSaleStatus;
  displayOrder: number;
  items: ProductSetItemInput[];
};

export const emptySetForm = (): SetFormState => ({
  name: "",
  description: "",
  saleStatus: "selling",
  displayOrder: 0,
  items: [],
});
