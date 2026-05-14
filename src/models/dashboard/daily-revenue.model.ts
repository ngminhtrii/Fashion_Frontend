import type { ReportingDateRange } from "./reporting-date-range.model";

export interface DailyRevenueSeriesPoint {
  reportDate: string;
  revenue: number;
  cost: number;
  profit: number;
  profitMargin: number;
  orderCount: number;
}

export interface DailyRevenueAggregateSummary {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalOrders: number;
  profitMargin: number;
  reportingDateRange: ReportingDateRange;
}
