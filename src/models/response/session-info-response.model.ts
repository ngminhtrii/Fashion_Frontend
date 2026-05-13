import { DeviceInfo } from "./device-info-response.model";

export interface SessionInfo {
  _id?: string;
  id: string;
  userAgent: string;
  ip: string | null;
  device?: DeviceInfo;
  browserName?: string | null;
  osName?: string | null;
  lastActive: string;
  isActive?: boolean;
  createdAt: string;
  expiresAt: string;
}
