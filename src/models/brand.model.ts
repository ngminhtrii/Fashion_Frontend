export interface Brand {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  logoUrl?: string | null;
  logoPublicId?: string | null;
  isActive?: boolean;
  deletedAt?: string | null;
  deletedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateBrandBody = {
  name: string;
  description?: string;
};

export type BrandStatusUpdatePayload = {
  isActive: boolean;
  cascade?: boolean;
};

export type UpdateBrandBody = Partial<CreateBrandBody>;
