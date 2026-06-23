export type SavingsRateCategory = 'critical' | 'low' | 'moderate' | 'good' | 'excellent'

export interface SummaryResult {
    monthlyIncome: number
    totalExpenses: number
    freeMoney: number
    savingsRate: number
    savingsRateCategory: SavingsRateCategory
}

export interface MonthlyProjection {
    month: string
    cumulativeSavings: number
}

export interface SavingsProjectionResult {
    chartData: MonthlyProjection[]
    currentAccumulated: number
    sixMonthTotal: number
    twelveMonthTotal: number
}

export interface CategoryAnalysis {
    category: string
    amount: number
    percentage: number
}

export interface ExpenseCategoryResult {
    categories: CategoryAnalysis[]
}

export interface ProjectionResponseApi {
    summary: SummaryResult
    savingsProjection: SavingsProjectionResult
    categoryAnalysis: ExpenseCategoryResult
}