export interface ProfileResponse {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  avatarUrl?: string | null;
  notifyNewProducts?: boolean;
  newProductDigestLabel?: string;
  createdAt?: string;
  updatedAt?: string;
}
