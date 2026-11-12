import webServices from '../../../utils/webservices'
import type { ProjectionResponseApi } from '../types/projections-adapter.types'

export const getProjections = (userId: string): Promise<{ success: boolean; data: ProjectionResponseApi }> =>
  webServices.GetData<{ success: boolean; data: ProjectionResponseApi }>({
    endpoint: `/api/projections/${userId}`,
  })
