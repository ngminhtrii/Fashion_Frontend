export interface FilterAttributeBrandLogo {
  url: string;
  public_id: string;
}

export interface FilterAttributeColorOption {
  id: string;
  name: string;
  type: "solid" | "half";
  code?: string;
  colors?: string[];
}

export interface FilterAttributeSizeOption {
  id: string;
  value: number | string;
  description: string;
}

export interface FilterAttributeCategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface FilterAttributeBrandOption {
  id: string;
  name: string;
  slug: string;
  logo?: FilterAttributeBrandLogo;
}

export interface FilterAttributeGenderOption {
  id: string;
  name: string;
}

export interface FilterAttributesPriceRange {
  min: number;
  max: number;
}

export interface FilterAttributesBuckets {
  categories: FilterAttributeCategoryOption[];
  brands: FilterAttributeBrandOption[];
  colors: FilterAttributeColorOption[];
  sizes: FilterAttributeSizeOption[];
  priceRange: FilterAttributesPriceRange;
  genders: FilterAttributeGenderOption[];
}

export interface FilterAttributesApiResponse {
  success: boolean;
  filters: FilterAttributesBuckets;
}
