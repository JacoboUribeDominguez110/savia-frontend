import type {
    FinancialHeroData,
    FinancialSummaryData,
    MonthlySpendingCardData,
    MonthlySpendingCategory,
    FinancialTrendChartData,
    FinancialTrendPoint,
    RawApiInsight,
    UnnecessaryInsightData,
} from '../types/dashboard.types'

// Raw shapes from the API — mirrors the current contract exactly.
// Update these when the API changes without touching the frontend models.

interface RawCategory {
    name: string
    amount: number
    color: string
}

interface RawMonthlyExpenses {
    total: number
    previous_total: number
    top_category: string
    categories: RawCategory[]
}

interface RawTrendPoint {
    month: number
    month_name: string
    income: number
    expenses: number
}

export interface RawDashboardData {
    balance: number
    total_balance: number
    salary: number
    financial_trend: RawTrendPoint[]
    monthly_expenses: RawMonthlyExpenses
    insights?: RawApiInsight[]
}

// Private helpers

const adaptCategory = (raw: RawCategory): MonthlySpendingCategory => ({
    name: raw.name,
    amount: raw.amount,
    color: raw.color,
})

const adaptTrendPoint = (raw: RawTrendPoint): FinancialTrendPoint => ({
    month: raw.month,
    month_name: raw.month_name,
    income: raw.income,
    expenses: raw.expenses,
})

// Public adapters — one per component

export const adaptFinancialHero = (raw: RawDashboardData): FinancialHeroData => ({
    balance: raw.balance,
    expensesTotal: raw.monthly_expenses?.total ?? 0,
    incomesTotal: raw.financial_trend.at(-1)?.income ?? 0
})

export const adaptFinancialSummary = (raw: RawDashboardData): FinancialSummaryData => ({
    salary: raw.salary,
    totalBalance: raw.total_balance
})

export const adaptMonthlySpendingCard = (raw: RawDashboardData): MonthlySpendingCardData => ({
    total: raw.monthly_expenses?.total ?? 0,
    previousTotal: raw.monthly_expenses?.previous_total ?? 0,
    topCategory: raw.monthly_expenses?.top_category ?? '',
    categories: raw.monthly_expenses?.categories?.map(adaptCategory) ?? [],
})

export const adaptFinancialTrendChart = (raw: RawDashboardData): FinancialTrendChartData =>
    raw.financial_trend?.map(adaptTrendPoint) ?? []

export const adaptUnnecessaryInsight = (raw: RawDashboardData): UnnecessaryInsightData | null => {
    const insight = raw.insights?.find(i => i.type === 'unnecessary_expenses')
    if (!insight) return null
    const { found, expense } = insight.data
    if (!found || !expense) return { found: false, title: '', description: '', totalSpent: 0 }
    return {
        found: true,
        title: insight.title,
        description: insight.description,
        totalSpent: expense.total_spent,
    }
}
