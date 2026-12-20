import type { VariantAdmin } from "../models/variant.model";

export function toVariantNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (
    value &&
    typeof value === "object" &&
    "toNumber" in value &&
    typeof (value as { toNumber: () => number }).toNumber === "function"
  ) {
    const parsed = Number((value as { toNumber: () => number }).toNumber());
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function normalizeVariantPricing<T extends VariantAdmin>(
  variant: T,
): T {
  const price = toVariantNumber(variant.price);
  const costPrice = toVariantNumber(variant.costPrice);
  const percentDiscount = Math.min(
    100,
    Math.max(0, toVariantNumber(variant.percentDiscount)),
  );
  const priceFinal = Math.round(price * (1 - percentDiscount / 100));
  const profit = priceFinal - costPrice;

  return {
    ...variant,
    price,
    costPrice,
    percentDiscount,
    priceFinal,
    profit,
  };
}
