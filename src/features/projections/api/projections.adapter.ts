import type { ProjectionsData } from '../types'
import type { ProjectionResponseApi } from '../types/projections-adapter.types'

export const adaptProjections = (raw: ProjectionResponseApi): ProjectionsData => ({
  summary: {
    income: raw.summary.monthlyIncome,
    expenses: raw.summary.totalExpenses,
    free_money: raw.summary.freeMoney,
    savings_rate: raw.summary.savingsRate,
  },
  savingsProjection: {
    points: raw.savingsProjection.chartData.map((p) => ({
      month: p.month,
      accumulated: p.cumulativeSavings,
    })),
    at_6_months: raw.savingsProjection.sixMonthTotal,
    at_12_months: raw.savingsProjection.twelveMonthTotal
  },
  categoryAnalysis: {
    items: raw.categoryAnalysis.categories
      .map((item) => ({
        id: 0,
        name: item.category,
        total: item.amount,
        percentage: item.percentage,
      }))
      .sort((a, b) => b.percentage - a.percentage)
  },
})
