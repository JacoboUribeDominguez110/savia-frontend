import webServices from '../../utils/webservices'

import type { ApiResponse } from '../../types/api'
import type { PocketSummary } from '../types/dashboard.types'

export const getPockets = (userId: string) =>
    webServices.GetData<ApiResponse<PocketSummary[]>>({
        endpoint: `/api/pockets/${userId}`,
    })

