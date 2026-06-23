import webServices from '../utils/webservices'

import type { ApiResponse } from '../types/api'

export const renamePocket = (pocketId: string, name: string) =>
  webServices.SetData<ApiResponse<{ id: string; name: string }>>({
    endpoint: `/api/pockets/${pocketId}`,
    method: 'PATCH',
    data: { name },
  })
