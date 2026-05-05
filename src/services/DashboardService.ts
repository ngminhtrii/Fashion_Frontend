import { mockResponse } from "./mockAdminData";

// Dashboard Data Interfaces
export interface DashboardData {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
}

export interface DailyRevenueItem {
  date: string;
  revenue: number;
  cost: number;
  profit: number;
  profitMargin: number;
  count: number;
}

export interface DailyRevenueSummary {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalOrders: number;
  profitMargin: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

export interface MonthlyRevenueItem {
  month: number;
  revenue: number;
  cost: number;
  profit: number;
  profitMargin: number;
  count: number;
}

export interface MonthlyRevenueSummary {
  totalYearlyRevenue: number;
  totalYearlyCost: number;
  totalYearlyProfit: number;
  totalYearlyOrders: number;
  yearlyProfitMargin: number;
}

export interface TopSellingProduct {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  image: string;
  percentage: number;
  profitMargin: number;
}

export interface TopSellingProductsSummary {
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  summary?:
    | DailyRevenueSummary
    | MonthlyRevenueSummary
    | TopSellingProductsSummary;
  year?: number;
  period?: string;
}

// Dashboard Service
export const dashboardService = {
  getDashboardData: (): Promise<{ data: ApiResponse<DashboardData> }> =>
    mockResponse({
      success: true,
      data: {
        totalProducts: 1,
        totalUsers: 1,
        totalOrders: 1,
        totalRevenue: 199000,
        totalCost: 120000,
        totalProfit: 79000,
        profitMargin: 39.7,
      },
    }),
  getDailyRevenue: (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    data: ApiResponse<DailyRevenueItem[]> & { summary: DailyRevenueSummary };
  }> =>
    mockResponse({
      success: true,
      data: [
        {
          date: params?.startDate || new Date().toISOString().slice(0, 10),
          revenue: 199000,
          cost: 120000,
          profit: 79000,
          profitMargin: 39.7,
          count: 1,
        },
      ],
      summary: {
        totalRevenue: 199000,
        totalCost: 120000,
        totalProfit: 79000,
        totalOrders: 1,
        profitMargin: 39.7,
        period: {
          startDate: params?.startDate || new Date().toISOString().slice(0, 10),
          endDate: params?.endDate || new Date().toISOString().slice(0, 10),
        },
      },
    }),
  getMonthlyRevenue: (params?: {
    year?: number;
  }): Promise<{
    data: ApiResponse<MonthlyRevenueItem[]> & {
      summary: MonthlyRevenueSummary;
      year: number;
    };
  }> =>
    mockResponse({
      success: true,
      data: [
        {
          month: new Date().getMonth() + 1,
          revenue: 199000,
          cost: 120000,
          profit: 79000,
          profitMargin: 39.7,
          count: 1,
        },
      ],
      summary: {
        totalYearlyRevenue: 199000,
        totalYearlyCost: 120000,
        totalYearlyProfit: 79000,
        totalYearlyOrders: 1,
        yearlyProfitMargin: 39.7,
      },
      year: params?.year || new Date().getFullYear(),
    }),
  getTopSellingProducts: (params?: {
    period?: "week" | "month" | "year";
    limit?: number;
  }): Promise<{
    data: ApiResponse<TopSellingProduct[]> & {
      summary: TopSellingProductsSummary;
      period: string;
    };
  }> =>
    mockResponse({
      success: true,
      data: [
        {
          productId: "product-1",
          productName: "Ao thun den basic",
          totalQuantity: 10,
          totalRevenue: 199000,
          totalCost: 120000,
          totalProfit: 79000,
          image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
          percentage: 100,
          profitMargin: 39.7,
        },
      ],
      summary: {
        totalQuantity: 10,
        totalRevenue: 199000,
        totalCost: 120000,
        totalProfit: 79000,
        profitMargin: 39.7,
        period: {
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
        },
      },
      period: params?.period || "month",
    }),
};

export default dashboardService;
