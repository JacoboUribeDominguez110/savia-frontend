import webServices from "../utils/webservices";

import type { ApiResponse } from "../types/api";
import type { CategoryChartResponse, ScheduledExpensesChartResponse } from "../types/charts.types";

export const getCategoryChart = (userId: string) =>
  webServices.GetData<ApiResponse<CategoryChartResponse>>({
    endpoint: `/api/charts/category/${userId}`,
  })

export const getScheduledExpensesChart = (userId: string) =>
  webServices.GetData<ApiResponse<ScheduledExpensesChartResponse>>({
    endpoint: `/api/charts/bar/scheduled/${userId}`,
  })
