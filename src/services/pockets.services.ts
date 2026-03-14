import webServices from '../utils/webservices'

import type { ApiResponse } from '../types/api'
import type { PocketSummary } from '../types/pockets.types'


export const getPockets = (userId: string) =>
  webServices.GetData<ApiResponse<PocketSummary[]>>({
    endpoint: `/api/pockets/${userId}`,
  })

export const renamePocket = (pocketId: string, name: string) =>
  webServices.SetData<ApiResponse<{ id: string; name: string }>>({
    endpoint: `/api/pockets/${pocketId}`,
    method: 'PATCH',
    data: { name },
  })
