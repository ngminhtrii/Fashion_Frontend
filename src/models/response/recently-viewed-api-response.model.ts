import type { RecentlyViewedItem } from "../recently-viewed.model";

export interface RecentlyViewedListApiResponse {
  success: boolean;
  message?: string;
  data?: RecentlyViewedItem[];
}

export type RecentlyViewedRange = "all" | "today" | "week";
