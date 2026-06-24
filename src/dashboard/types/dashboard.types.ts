export interface DashboardData {
    balance: number
    salary: number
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
