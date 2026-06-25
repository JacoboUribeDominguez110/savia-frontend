import { WebServices } from '../../../utils/webservices'
import type { ProjectionResponseApi } from '../types/projections-adapter.types'

const projectionsClient = new WebServices('http://localhost:3001')

export const getProjections = (userId: string): Promise<ProjectionResponseApi> =>
  projectionsClient.GetData<ProjectionResponseApi>({
    endpoint: `/projections/${userId}`,
  })
