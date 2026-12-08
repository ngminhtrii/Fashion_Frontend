import type {
  RecentlyViewedListApiResponse,
  RecentlyViewedRange,
} from "../models/response/recently-viewed-api-response.model";
import type { RecentlyViewedItem } from "../models/recently-viewed.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

const RECENTLY_VIEWED = "/api/v1/users/recently-viewed";

export function recentlyViewedItemsFromListResponse(
  body: RecentlyViewedListApiResponse | undefined | null,
): RecentlyViewedItem[] {
  if (!body?.success || !Array.isArray(body.data)) return [];
  return body.data;
}

export const recentlyViewedApi = {
  getList: (range: RecentlyViewedRange = "all") =>
    axiosInstanceAuth.get<RecentlyViewedListApiResponse>(RECENTLY_VIEWED, {
      params: { range },
    }),

  record: (productId: string) =>
    axiosInstanceAuth.post(RECENTLY_VIEWED, { productId }),

  remove: (productId: string) =>
    axiosInstanceAuth.delete(`${RECENTLY_VIEWED}/${productId}`),
};

export default recentlyViewedApi;
