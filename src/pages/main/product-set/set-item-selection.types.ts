/** Lựa chọn màu/size của một món trong set (phía client). */
export type SetItemSelection = {
  itemId: string;
  productId: string;
  productName: string;
  selected: boolean;
  variantId: string;
  sizeId: string;
  quantity: number;
  unitPrice: number;
};
