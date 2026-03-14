import webServices from "../utils/webservices";

import type { ApiResponse } from "../types/api";
import type { CustomPieChart } from "../types/charts.types";

export const getCategoryChart = (userId: string) =>
  webServices.GetData<ApiResponse<CustomPieChart[]>>({
    endpoint: `/api/charts/category/${userId}`,
  })
