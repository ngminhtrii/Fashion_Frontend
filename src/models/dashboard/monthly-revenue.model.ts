export interface MonthlyRevenueSeriesPoint {
  month: number;
  revenue: number;
  cost: number;
  profit: number;
  profitMargin: number;
  orderCount: number;
}

export interface MonthlyRevenueYearlySummary {
  totalYearlyRevenue: number;
  totalYearlyCost: number;
  totalYearlyProfit: number;
  totalYearlyOrders: number;
  yearlyProfitMargin: number;
}
