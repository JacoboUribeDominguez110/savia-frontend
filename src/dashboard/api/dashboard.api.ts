import webServices from '../../utils/webservices'

import type { ApiResponse } from '../../types/api'
import type { PocketSummary, DashboardData } from '../types/dashboard.types'

export const getPockets = (userId: string) =>
    webServices.GetData<ApiResponse<PocketSummary[]>>({
        endpoint: `/api/pockets/${userId}`,
    })

export const getDashboard = (userId: string) =>
    webServices.GetData<ApiResponse<DashboardData>>({
        endpoint: `/api/dashboard/${userId}`,
    })

