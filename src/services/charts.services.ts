import webServices from "../utils/webservices";

import type { ApiResponse } from "../types/api";
import type {
  CategoryChartResponse,
  ScheduledExpensesChartResponse,
  MonthlyTrendResponse,
  DailyHeatmapResponse,
  MonthlyExpensesResponse,
  GoalsProgressResponse,
} from "../types/charts.types";

export const getCategoryChart = (userId: string) =>
  webServices.GetData<ApiResponse<CategoryChartResponse>>({
    endpoint: `/api/charts/category/${userId}`,
  })

export const getScheduledExpensesChart = (userId: string) =>
  webServices.GetData<ApiResponse<ScheduledExpensesChartResponse>>({
    endpoint: `/api/charts/bar/scheduled/${userId}`,
  })

export const getMonthlyTrendChart = (userId: string) =>
  webServices.GetData<ApiResponse<MonthlyTrendResponse>>({
    endpoint: `/api/charts/monthly-trend/${userId}`,
  })

export const getDailyHeatmapChart = (userId: string, year?: number, month?: number) => {
  const params = year && month ? `?year=${year}&month=${month}` : ''
  return webServices.GetData<ApiResponse<DailyHeatmapResponse>>({
    endpoint: `/api/charts/daily-heatmap/${userId}${params}`,
  })
}

export const getMonthlyExpensesChart = (userId: string) =>
  webServices.GetData<ApiResponse<MonthlyExpensesResponse>>({
    endpoint: `/api/charts/monthly-expenses/${userId}`,
  })

export const getGoalsProgressChart = (userId: string) =>
  webServices.GetData<ApiResponse<GoalsProgressResponse>>({
    endpoint: `/api/charts/goals-progress/${userId}`,
  })
