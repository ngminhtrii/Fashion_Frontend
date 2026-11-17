import { useEffect, useMemo, useState } from "react";
import type { ProductSetDetail, ProductSetItemDetail } from "../../../models/product-set.model";
import type { SetItemSelection } from "./set-item-selection.types";

type VariantLike = {
  id?: string;
  price?: number;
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
  const price = Number(variant.price ?? 0);
  const discount = Number(variant.percentDiscount ?? 0);
  if (discount > 0) return Math.round(price * (1 - discount / 100));
  return price;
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
      productName: item.product?.name || item.roleLabel || item.productId,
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
    updateItem(item.id, {
      variantId,
      sizeId: pickDefaultSizeId(variant),
      unitPrice: unitPriceOf(variant),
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

  const canAddSelected = selectedLines.every(
    (line) => line.variantId && line.sizeId && line.quantity >= 1,
  );

  const requiredMissing = useMemo(() => {
    if (!set) return false;
    return set.items.some((item) => {
      if (!item.isRequired) return false;
      const sel = selections[item.id];
      return !sel?.selected || !sel.variantId || !sel.sizeId;
    });
  }, [set, selections]);

  return {
    selections,
    updateItem,
    changeVariant,
    selectedLines,
    totalPrice,
    canAddSelected,
    requiredMissing,
    getVariants,
  };
};
