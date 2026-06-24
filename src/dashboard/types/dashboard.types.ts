export interface DashboardData {
    balance: number
    salary: number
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
