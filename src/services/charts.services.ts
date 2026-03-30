import webServices from "../utils/webservices";

import type { ApiResponse } from "../types/api";
import type { CategoryChartResponse } from "../types/charts.types";

export const getCategoryChart = (userId: string) =>
  webServices.GetData<ApiResponse<CategoryChartResponse>>({
    endpoint: `/api/charts/category/${userId}`,
  })
