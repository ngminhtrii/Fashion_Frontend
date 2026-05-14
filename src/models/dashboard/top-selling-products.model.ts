import type { ReportingDateRange } from "./reporting-date-range.model";

export interface TopSellingProductRow {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  productImageUrl: string;
  quantitySharePercent: number;
  profitMargin: number;
}

export interface TopSellingProductsAggregateSummary {
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  reportingDateRange: ReportingDateRange;
}
