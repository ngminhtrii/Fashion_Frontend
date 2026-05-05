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
        totalUsers: 2,
        totalOrders: 1,
        totalRevenue: 299100,
        totalCost: 150000,
        totalProfit: 149100,
        profitMargin: 49.8,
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
          revenue: 299100,
          cost: 150000,
          profit: 149100,
          profitMargin: 49.8,
          count: 1,
        },
      ],
      summary: {
        totalRevenue: 299100,
        totalCost: 150000,
        totalProfit: 149100,
        totalOrders: 1,
        profitMargin: 49.8,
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
          revenue: 299100,
          cost: 150000,
          profit: 149100,
          profitMargin: 49.8,
          count: 1,
        },
      ],
      summary: {
        totalYearlyRevenue: 299100,
        totalYearlyCost: 150000,
        totalYearlyProfit: 149100,
        totalYearlyOrders: 1,
        yearlyProfitMargin: 49.8,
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
          productName: "Áo Thun Nam Cổ Tròn Basic Aristino",
          totalQuantity: 15,
          totalRevenue: 299100,
          totalCost: 150000,
          totalProfit: 149100,
          image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
          percentage: 100,
          profitMargin: 49.8,
        },
      ],
      summary: {
        totalQuantity: 15,
        totalRevenue: 299100,
        totalCost: 150000,
        totalProfit: 149100,
        profitMargin: 49.8,
        period: {
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
        },
      },
      period: params?.period || "month",
    }),
};

export default dashboardService;
