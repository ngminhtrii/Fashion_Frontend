import type { FilterAttributeBrandLogo } from "./filter-attributes-response.model";

export type FilterSearchSuggestionEntityType = "product" | "category" | "brand";

export interface FilterSearchSuggestion {
  type: FilterSearchSuggestionEntityType;
  id: string;
  name: string;
  slug: string;
  image?: string;
  logo?: FilterAttributeBrandLogo;
}

export interface FilterSuggestionsApiResponse {
  success: boolean;
  suggestions: FilterSearchSuggestion[];
  keyword: string;
}
