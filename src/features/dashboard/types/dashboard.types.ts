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

// Insights

export interface UnnecessaryExpenseItem {
    name: string
    value: number
    date: string
    category_name: string | null
    category_color: string | null
}

export interface RecurringExpenseGroup {
    name: string
    average_value: number
    frequency_days: number
    occurrences: number
    total_spent: number
    category_name: string | null
    category_color: string | null
    transactions: UnnecessaryExpenseItem[]
}

export interface UnnecessaryExpensesData {
    found: boolean
    expense: RecurringExpenseGroup | null
    percentage_of_income: number
}

export interface RawApiInsight {
    type: string
    title: string
    description: string
    data: UnnecessaryExpensesData
}

export interface UnnecessaryInsightData {
    found: boolean
    title: string
    description: string
    totalSpent: number
}
