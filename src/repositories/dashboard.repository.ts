import type {
  DailyRevenueAggregateSummary,
  DailyRevenueSeriesPoint,
  DashboardOverviewMetrics,
  MonthlyRevenueSeriesPoint,
  MonthlyRevenueYearlySummary,
  TopSellingProductRow,
  TopSellingProductsAggregateSummary,
  TopSellingProductsReportPeriodType,
} from "../models/dashboard";
import type { DashboardApiResponse } from "../models/response/dashboard-api-response.model";
import type { DailyRevenueQueryRequest } from "../models/request/daily-revenue-query-request.model";
import type { MonthlyRevenueQueryRequest } from "../models/request/monthly-revenue-query-request.model";
import type { TopSellingProductsQueryRequest } from "../models/request/top-selling-products-query-request.model";
import { mockResponse } from "./mock-admin-data.repository";

export const dashboardRepository = {
  /**
   * Lấy KPI tổng quan trang admin dashboard
   * @returns KPI tổng quan trang admin dashboard
   */
  getDashboardOverviewMetrics: (): Promise<{
    data: DashboardApiResponse<DashboardOverviewMetrics>;
  }> =>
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

  /**
   * Lấy dữ liệu doanh thu ngày
   * @param query - Các tham số truy vấn
   * @returns Dữ liệu doanh thu ngày
   */
  getDailyRevenueSeries: (
    query?: DailyRevenueQueryRequest,
  ): Promise<{
    data: DashboardApiResponse<DailyRevenueSeriesPoint[]> & {
      summary: DailyRevenueAggregateSummary;
    };
  }> =>
    mockResponse({
      success: true,
      data: [
        {
          reportDate: query?.startDate || new Date().toISOString().slice(0, 10),
          revenue: 299100,
          cost: 150000,
          profit: 149100,
          profitMargin: 49.8,
          orderCount: 1,
        },
      ],
      summary: {
        totalRevenue: 299100,
        totalCost: 150000,
        totalProfit: 149100,
        totalOrders: 1,
        profitMargin: 49.8,
        reportingDateRange: {
          startDate: query?.startDate || new Date().toISOString().slice(0, 10),
          endDate: query?.endDate || new Date().toISOString().slice(0, 10),
        },
      },
    }),

  /**
   * Lấy dữ liệu doanh thu tháng
   * @param query - Các tham số truy vấn
   * @returns Dữ liệu doanh thu tháng
   */
  getMonthlyRevenueSeries: (
    query?: MonthlyRevenueQueryRequest,
  ): Promise<{
    data: DashboardApiResponse<MonthlyRevenueSeriesPoint[]> & {
      summary: MonthlyRevenueYearlySummary;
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
          orderCount: 1,
        },
      ],
      summary: {
        totalYearlyRevenue: 299100,
        totalYearlyCost: 150000,
        totalYearlyProfit: 149100,
        totalYearlyOrders: 1,
        yearlyProfitMargin: 49.8,
      },
      year: query?.year || new Date().getFullYear(),
    }),

  /**
   * Lấy dữ liệu sản phẩm bán chạy
   * @param query - Các tham số truy vấn
   * @returns Dữ liệu sản phẩm bán chạy
   */
  getTopSellingProducts: (
    query?: TopSellingProductsQueryRequest,
  ): Promise<{
    data: DashboardApiResponse<TopSellingProductRow[]> & {
      summary: TopSellingProductsAggregateSummary;
      reportPeriodType: TopSellingProductsReportPeriodType;
    };
  }> =>
    mockResponse({
      success: true,
      data: [
        {
          productId: "product-1",
          productName: "Ao Thun Nam Co Tron Basic Aristino",
          totalQuantity: 15,
          totalRevenue: 299100,
          totalCost: 150000,
          totalProfit: 149100,
          productImageUrl:
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
          quantitySharePercent: 100,
          profitMargin: 49.8,
        },
      ],
      summary: {
        totalQuantity: 15,
        totalRevenue: 299100,
        totalCost: 150000,
        totalProfit: 149100,
        profitMargin: 49.8,
        reportingDateRange: {
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
        },
      },
      reportPeriodType: query?.reportPeriodType || "month",
    }),
};

export default dashboardRepository;
