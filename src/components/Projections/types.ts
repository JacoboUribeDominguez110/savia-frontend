export type CatStatus = 'ok' | 'warn' | 'critical'

export interface CatHealthItem {
  id: number
  name: string
  total: number
  pct: number
  status: CatStatus
}

export interface ProjectionPoint {
  month: string
  base: number
  simulated: number
}
