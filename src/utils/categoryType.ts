import {
  CATEGORY_TYPE_LABELS,
  type CategoryType,
} from "../repositories/mock-admin-data.repository";

export const SIZE_CATEGORY_TYPES: readonly CategoryType[] = [
  "clothing",
  "footwear",
  "headwear",
  "bag",
  "belt",
] as const;

const TYPE_ALIASES: Record<CategoryType, string[]> = {
  clothing: [
    "clothing",
    "quan ao",
    "quần áo",
    "ao",
    "áo",
    "ao nam",
    "áo nam",
    "quan nam",
    "quần nam",
    "apparel",
    "thoi trang",
    "thời trang",
  ],
  footwear: [
    "footwear",
    "giay",
    "giày",
    "dep",
    "dép",
    "giay dep",
    "giày dép",
    "shoes",
    "sneaker",
  ],
  headwear: ["headwear", "non", "nón", "mu", "mũ", "hat", "cap"],
  bag: ["bag", "tui", "túi", "balo", "backpack", "phu kien", "phụ kiện"],
  belt: ["belt", "that lung", "thắt lưng", "day nit", "dây nịt"],
};

function normalizeTypeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");
}

export interface CategoryTypeHints {
  name?: string | null;
  slug?: string | null;
}

/** Map category.type (free text) to Size API enum for loading variant sizes. */
export function resolveSizeCategoryType(
  type: string | null | undefined,
  hints?: CategoryTypeHints,
): CategoryType | null {
  const candidates = [type, hints?.name, hints?.slug]
    .filter((v): v is string => Boolean(v?.trim()))
    .map(normalizeTypeKey);

  for (const key of candidates) {
    if ((SIZE_CATEGORY_TYPES as readonly string[]).includes(key)) {
      return key as CategoryType;
    }

    for (const [catType, label] of Object.entries(CATEGORY_TYPE_LABELS) as [
      CategoryType,
      string,
    ][]) {
      if (normalizeTypeKey(label) === key) {
        return catType;
      }
    }

    for (const catType of SIZE_CATEGORY_TYPES) {
      if (TYPE_ALIASES[catType].some((alias) => normalizeTypeKey(alias) === key)) {
        return catType;
      }
    }

    for (const catType of SIZE_CATEGORY_TYPES) {
      if (
        TYPE_ALIASES[catType].some(
          (alias) =>
            key.includes(normalizeTypeKey(alias)) ||
            normalizeTypeKey(alias).includes(key),
        )
      ) {
        return catType;
      }
    }
  }

  return null;
}

export function categoryTypeLabel(
  type: string | null | undefined,
  hints?: CategoryTypeHints,
): string {
  const resolved = resolveSizeCategoryType(type, hints);
  if (resolved) return CATEGORY_TYPE_LABELS[resolved];
  return type?.trim() || "";
}
