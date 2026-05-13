import { User } from "./user-response.model";

export interface LoginPayload {
  accessToken: string;
  refreshToken: string;
  user: User;
}
