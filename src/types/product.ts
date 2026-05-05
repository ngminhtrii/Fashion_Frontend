import type { CategoryType } from "../services/mockAdminData";

export type { CategoryType };

export interface ProductAttributes {
  colors?: Array<{
    _id: string;
    name: string;
    code: string;
    type: "solid" | "half";
    colors?: string[];
  }>;
  sizes?: Array<{
    _id: string;
    value: string | number;
    description?: string;
    type?: CategoryType;
  }>;
  priceRange?: {
    min: number;
    max: number;
  };
  inventoryMatrix?: {
    summary?: {
      total: number;
    };
  };
}

export interface ProductVariants {
  [key: string]: {
    id: string;
    sizes?: Array<{
      sizeId: string;
      sizeValue?: string | number;
      quantity: number;
      description?: string;
    }>;
    price?: number;
    priceFinal?: number;
    percentDiscount?: number;
  };
}

export interface ProductImages {
  [key: string]: Array<{
    url: string;
    alt?: string;
  }>;
}

export interface Variant {
  _id: string;
  product:
    | {
        _id: string;
        name: string;
      }
    | string;
  color:
    | {
        _id: string;
        name: string;
        code?: string;
        type: "solid" | "half";
        colors?: string[];
      }
    | string;
  price: number;
  costPrice?: number;
  percentDiscount?: number;
  priceFinal?: number;
  profit?: number;
  // gender đã bị loại bỏ – shop thời trang nam, mặc định tất cả là nam
  sizes: Array<{
    _id?: string;
    size:
      | {
          _id: string;
          value: string | number;
          description?: string;
          type?: CategoryType;
        }
      | string;
    quantity: number;
  }>;
  isActive: boolean;
  deletedAt?: Date | string | null;
  imagesvariant?: Array<{
    _id: string;
    url: string;
    isMain: boolean;
    displayOrder: number;
  }>;
}
