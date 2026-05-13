export interface Category {
  id: string;
  name: string;
  slug?: string;
  type?: "clothing" | "footwear" | "headwear" | "bag" | "belt";
  description?: string;
  isActive?: boolean;
  deletedAt?: string | null;
  deletedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
