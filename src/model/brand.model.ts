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
