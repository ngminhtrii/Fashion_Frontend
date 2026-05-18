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
import { axiosInstanceAuth } from "../utils/axiosIntance";

const DASHBOARD = "/api/v1/admin/dashboard";

export const dashboardRepository = {
  /**
   * Lấy KPI tổng quan trang admin dashboard
   */
  getDashboardOverviewMetrics: async (): Promise<{
    data: DashboardApiResponse<DashboardOverviewMetrics>;
  }> => {
    const res = await axiosInstanceAuth.get<DashboardApiResponse<DashboardOverviewMetrics>>(
      `${DASHBOARD}/overview`,
    );
    return { data: res.data };
  },

  /**
   * Lấy dữ liệu doanh thu ngày
   */
  getDailyRevenueSeries: async (
    query?: DailyRevenueQueryRequest,
  ): Promise<{
    data: DashboardApiResponse<DailyRevenueSeriesPoint[]> & {
      summary: DailyRevenueAggregateSummary;
    };
  }> => {
    const res = await axiosInstanceAuth.get<
      DashboardApiResponse<DailyRevenueSeriesPoint[]> & {
        summary: DailyRevenueAggregateSummary;
      }
    >(`${DASHBOARD}/revenue/daily`, { params: query });
    return { data: res.data };
  },

  /**
   * Lấy dữ liệu doanh thu tháng
   */
  getMonthlyRevenueSeries: async (
    query?: MonthlyRevenueQueryRequest,
  ): Promise<{
    data: DashboardApiResponse<MonthlyRevenueSeriesPoint[]> & {
      summary: MonthlyRevenueYearlySummary;
      year: number;
    };
  }> => {
    const res = await axiosInstanceAuth.get<
      DashboardApiResponse<MonthlyRevenueSeriesPoint[]> & {
        summary: MonthlyRevenueYearlySummary;
        year: number;
      }
    >(`${DASHBOARD}/revenue/monthly`, { params: query });
    return { data: res.data };
  },

  /**
   * Lấy dữ liệu sản phẩm bán chạy
   */
  getTopSellingProducts: async (
    query?: TopSellingProductsQueryRequest,
  ): Promise<{
    data: DashboardApiResponse<TopSellingProductRow[]> & {
      summary: TopSellingProductsAggregateSummary;
      reportPeriodType: TopSellingProductsReportPeriodType;
    };
  }> => {
    const res = await axiosInstanceAuth.get<
      DashboardApiResponse<TopSellingProductRow[]> & {
        summary: TopSellingProductsAggregateSummary;
        reportPeriodType: TopSellingProductsReportPeriodType;
      }
    >(`${DASHBOARD}/products/top-selling`, { params: query });
    return { data: res.data };
  },
};

export default dashboardRepository;
