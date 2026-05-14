import type { FilterAttributesApiResponse } from "../models/response/filter-attributes-response.model";
import type { FilterSuggestionsQueryParams } from "../models/request/filter-suggestions-query-request.model";
import type { FilterSuggestionsApiResponse } from "../models/response/filter-suggestions-response.model";
import { axiosInstance } from "../utils/axiosIntance";

export const filterService = {
  getFilterAttributes: (): Promise<{ data: FilterAttributesApiResponse }> =>
    axiosInstance.get("/api/v1/filters/attributes"),

  getSuggestions: (
    params: FilterSuggestionsQueryParams,
  ): Promise<{ data: FilterSuggestionsApiResponse }> =>
    axiosInstance.get("/api/v1/filters/suggestions", { params }),
};

export default filterService;
