export interface LoginResponse {
  _id?: string;
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isVerified: boolean;
  avatar?: string;
  avatarUrl?: string | null;
  isActive?: boolean;
  token?: string;
  refreshToken?: string;
}
