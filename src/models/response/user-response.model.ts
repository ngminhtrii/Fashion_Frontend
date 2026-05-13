export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  isVerified: boolean;
  isActive?: boolean;
  avatarUrl?: string | null;
}
