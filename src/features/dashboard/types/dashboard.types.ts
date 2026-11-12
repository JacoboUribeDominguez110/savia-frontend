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
    type?: string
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

export interface HighestSpendingBudgetData {
    found: boolean
    budget_name: string | null
    total_spent: number
    average_budget_spent: number
    percentage_above_average: number
    previous_month_spent: number
    difference_vs_previous: number
}

export interface RawApiInsight {
    type: string
    title: string
    description: string
    data: unknown
}

export interface UnnecessaryInsightData {
    found: boolean
    title: string
    totalSpent: number
    expenseName: string
    frequencyDays: number
    percentageOfIncome: number
}

export interface HighestSpendingInsightData {
    found: boolean
    title: string
    budgetName: string
    totalSpent: number
    percentageAboveAverage: number
    differenceVsPrevious: number
}

export interface BudgetAtRiskData {
    found: boolean
    name: string | null
    budget: number
    spent: number
    remaining: number
    percentage_used: number
    is_overspent: boolean
}

export interface BudgetAtRiskInsightData {
    found: boolean
    title: string
    name: string
    budget: number
    spent: number
    remaining: number
    percentageUsed: number
    isOverspent: boolean
}
