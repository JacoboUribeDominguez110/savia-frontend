export interface FinancialTrendPoint {
    month: number
    month_name: string
    income: number
    expenses: number
}

export interface MonthlySpendingCategory {
    name: string
    amount: number
    color: string
}

export interface MonthlySpendingData {
    total: number
    previous_total: number
    top_category: string
    categories: MonthlySpendingCategory[]
}

export interface FinancialHeroData {
    balance: number
    expensesTotal: number,
    incomesTotal: number
}

export interface FinancialSummaryData {
    salary: number,
    totalBalance: number
}

export interface MonthlySpendingCardData {
    total: number
    previousTotal: number
    topCategory: string
    categories: MonthlySpendingCategory[]
}

export type FinancialTrendChartData = FinancialTrendPoint[]

export interface DashboardData {
    balance: number
    total_balance: number
    salary: number
    financial_trend: FinancialTrendPoint[]
    monthly_expenses: MonthlySpendingData
}

export interface SummaryPocketExpense {
    name: string
    value: number
}

export interface PocketSummary {
    pocket_id: string
    pocket_name: string
    total_expenses: string
    total_value: string
    expenses: SummaryPocketExpense[]
}
