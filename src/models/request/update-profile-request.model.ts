export interface UpdateProfileRequest {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
  notifyNewProducts?: boolean;
}
