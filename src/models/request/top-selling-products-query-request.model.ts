import type { TopSellingProductsReportPeriodType } from "../dashboard/dashboard-report-period-type.model";

export interface TopSellingProductsQueryRequest {
  reportPeriodType?: TopSellingProductsReportPeriodType;
  limit?: number;
}
