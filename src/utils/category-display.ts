/** Chuỗi `category.type` / `size.type` lưu trong DB, ví dụ "Áo", "Quần". */
export type CategoryType = string;

const PAIR_UNITS = new Set(["giày", "giay", "footwear", "dép", "dep"]);

export function categoryTypeLabel(type: string | null | undefined): string {
  return type?.trim() ?? "";
}

export function unitForCategoryType(type: string | null | undefined): string {
  const key = type?.trim().toLowerCase() ?? "";
  if (PAIR_UNITS.has(key)) return "đôi";
  return "cái";
}