import webServices from '../../../utils/webservices'

import type { ApiResponse } from '../../../types/api'
import type { PocketSummary, DashboardData, MonthlySpendingData } from '../types/dashboard.types'

export const getPockets = (userId: string) =>
    webServices.GetData<ApiResponse<PocketSummary[]>>({
        endpoint: `/api/pockets/${userId}`,
    })

export const getDashboard = (userId: string) =>
    webServices.GetData<ApiResponse<DashboardData>>({
        endpoint: `/api/dashboard/${userId}`,
    })

export const getMonthlySpending = (userId: string) =>
    webServices.GetData<ApiResponse<MonthlySpendingData>>({
        endpoint: `/api/charts/monthly-expenses/${userId}`,
    })

