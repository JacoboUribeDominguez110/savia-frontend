export interface GlobalHealthData {
    budget_total: number
    spending_total: number
    budget_used_percentage: number
    over_budget_count: number
}

export interface CategoryBreakdownItem {
    name: string
    color: string | null
    total: number
    percentage: number
}

export interface BudgetGridItem {
    name: string
    category: string
    spent: number
    budget_total: number
    percentage_used: number
    over_budget_amount?: number
}

export interface SpendingAnalysisResponse {
    global_health: GlobalHealthData
    category_breakdown: CategoryBreakdownItem[]
    budget_grid: BudgetGridItem[]
}
