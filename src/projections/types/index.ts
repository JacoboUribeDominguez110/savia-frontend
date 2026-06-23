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

export interface ProjectionSummary {
  income: number
  expenses: number
  free_money: number
  savings_rate: number
}

export interface SavingsProjectionPoint {
  month: string
  accumulated: number
}

export interface SavingsProjection {
  points: SavingsProjectionPoint[]
  at_6_months: number
  at_12_months: number
}

export interface CategoryAnalysisItem {
  id: number
  name: string
  total: number
  percentage: number
}

export interface CategoryAnalysis {
  items: CategoryAnalysisItem[]
}

export interface ProjectionsData {
  summary: ProjectionSummary
  savingsProjection: SavingsProjection
  categoryAnalysis: CategoryAnalysis
}
