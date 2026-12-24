import { useEffect, useMemo, useState } from "react";
import type { ProductSetDetail, ProductSetItemDetail } from "../../../models/product-set.model";
import type { SetItemSelection } from "./set-item-selection.types";

type VariantLike = {
  id?: string;
  price?: number;
  priceFinal?: number;
  percentDiscount?: number;
  color?: { id?: string; name?: string };
  sizes?: Array<{
    size?: { id?: string; value?: number | string };
    quantity?: number;
  }>;
  images?: Array<{ url?: string; isMain?: boolean }>;
};

const getVariants = (item: ProductSetItemDetail): VariantLike[] => {
  const raw = item.product?.variants;
  return Array.isArray(raw) ? (raw as VariantLike[]) : [];
};

const pickDefaultVariant = (item: ProductSetItemDetail): VariantLike | null => {
  const variants = getVariants(item);
  if (!variants.length) return null;
  if (item.defaultVariantId) {
    const found = variants.find((v) => v.id === item.defaultVariantId);
    if (found) return found;
  }
  return variants[0] ?? null;
};

const pickDefaultSizeId = (variant: VariantLike | null): string => {
  if (!variant?.sizes?.length) return "";
  const inStock = variant.sizes.find((s) => (s.quantity ?? 0) > 0);
  return (inStock ?? variant.sizes[0])?.size?.id ?? "";
};

const unitPriceOf = (variant: VariantLike | null): number => {
  if (!variant) return 0;
  const finalPrice = Number(variant.priceFinal);
  if (Number.isFinite(finalPrice) && finalPrice > 0) return finalPrice;
  const price = Number(variant.price ?? 0);
  const discount = Number(variant.percentDiscount ?? 0);
  if (discount > 0) return Math.round(price * (1 - discount / 100));
  return price;
};

const canAddItem = (
  item: ProductSetItemDetail,
  selection: SetItemSelection | undefined,
): boolean => {
  if (!selection?.variantId || !selection.sizeId || selection.quantity < 1) {
    return false;
  }

  const variant = getVariants(item).find(
    (candidate) => candidate.id === selection.variantId,
  );
  const size = variant?.sizes?.find(
    (candidate) => candidate.size?.id === selection.sizeId,
  );
  return Boolean(size && (size.quantity ?? 0) >= selection.quantity);
};

const buildInitialSelections = (
  set: ProductSetDetail,
): Record<string, SetItemSelection> => {
  const map: Record<string, SetItemSelection> = {};
  for (const item of set.items) {
    const variant = pickDefaultVariant(item);
    map[item.id] = {
      itemId: item.id,
      productId: item.productId,
      productName: item.product?.name || item.productId,
      selected: true,
      variantId: variant?.id || "",
      sizeId: pickDefaultSizeId(variant),
      quantity: 1,
      unitPrice: unitPriceOf(variant),
    };
  }
  return map;
};

export const useSetItemSelections = (set: ProductSetDetail | null) => {
  const [selections, setSelections] = useState<Record<string, SetItemSelection>>(
    {},
  );

  useEffect(() => {
    if (!set) {
      setSelections({});
      return;
    }
    setSelections(buildInitialSelections(set));
  }, [set]);

  const updateItem = (
    itemId: string,
    patch: Partial<SetItemSelection>,
  ) => {
    setSelections((prev) => {
      const current = prev[itemId];
      if (!current) return prev;
      return { ...prev, [itemId]: { ...current, ...patch } };
    });
  };

  const changeVariant = (item: ProductSetItemDetail, variantId: string) => {
    const variant =
      getVariants(item).find((v) => v.id === variantId) ?? null;
    const sizeId = pickDefaultSizeId(variant);
    const stock =
      variant?.sizes?.find((size) => size.size?.id === sizeId)?.quantity ?? 1;
    updateItem(item.id, {
      variantId,
      sizeId,
      unitPrice: unitPriceOf(variant),
      quantity: Math.min(selections[item.id]?.quantity ?? 1, Math.max(stock, 1)),
    });
  };

  const selectedLines = useMemo(
    () => Object.values(selections).filter((s) => s.selected),
    [selections],
  );

  const totalPrice = useMemo(
    () =>
      selectedLines.reduce(
        (sum, line) => sum + line.unitPrice * line.quantity,
        0,
      ),
    [selectedLines],
  );

  const originalTotalPrice = useMemo(
    () =>
      selectedLines.reduce((sum, line) => {
        const item = set?.items.find((candidate) => candidate.id === line.itemId);
        const variant = item
          ? getVariants(item).find(
              (candidate) => candidate.id === line.variantId,
            )
          : null;
        const originalUnitPrice = Number(variant?.price);
        return (
          sum +
          (Number.isFinite(originalUnitPrice) && originalUnitPrice > 0
            ? originalUnitPrice
            : line.unitPrice) *
            line.quantity
        );
      }, 0),
    [selectedLines, set],
  );

  const canAddSelected = selectedLines.every((line) => {
    const item = set?.items.find((candidate) => candidate.id === line.itemId);
    return item ? canAddItem(item, line) : false;
  });

  const canAddFullSet = Boolean(
    set &&
      set.items.length > 0 &&
      set.items.every((item) => canAddItem(item, selections[item.id])),
  );

  return {
    selections,
    updateItem,
    changeVariant,
    selectedLines,
    totalPrice,
    originalTotalPrice,
    canAddSelected,
    canAddFullSet,
    getVariants,
  };
};
