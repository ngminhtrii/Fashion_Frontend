import type { DailyRevenueAggregateSummary } from "../dashboard/daily-revenue.model";
import type { TopSellingProductsReportPeriodType } from "../dashboard/dashboard-report-period-type.model";
import type { MonthlyRevenueYearlySummary } from "../dashboard/monthly-revenue.model";
import type { TopSellingProductsAggregateSummary } from "../dashboard/top-selling-products.model";

export interface DashboardApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  summary?:
    | DailyRevenueAggregateSummary
    | MonthlyRevenueYearlySummary
    | TopSellingProductsAggregateSummary;
  year?: number;
  reportPeriodType?: TopSellingProductsReportPeriodType;
}
