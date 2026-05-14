import type { FilterAttributesApiResponse } from "../models/response/filter-attributes-response.model";
import type { FilterSuggestionsQueryParams } from "../models/request/filter-suggestions-query-request.model";
import type { FilterSuggestionsApiResponse } from "../models/response/filter-suggestions-response.model";
import { axiosInstance } from "../utils/axiosIntance";

const FILTERS = "/api/v1/filters";

export const filterService = {
  /**
   * Lấy các thuộc tính của sản phẩm
   * @returns Các thuộc tính của sản phẩm
   */
  getFilterAttributes: (): Promise<{ data: FilterAttributesApiResponse }> =>
    axiosInstance.get(`${FILTERS}/attributes`),

  /**
   * Lấy các gợi ý tìm kiếm
   * @param params - Các tham số truy vấn
   * @returns Các gợi ý tìm kiếm
   */
  getSuggestions: (
    params: FilterSuggestionsQueryParams,
  ): Promise<{ data: FilterSuggestionsApiResponse }> =>
    axiosInstance.get(`${FILTERS}/suggestions`, { params }),
};
