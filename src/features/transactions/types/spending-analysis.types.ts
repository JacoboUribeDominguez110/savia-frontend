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
    budget_id: number
    name: string
    category: string
    spent: number
    budget_total: number
    percentage_used: number
    over_budget_amount?: number
}

export interface DebtGridItem {
    debt_id: string
    name: string
    category: string
    paid_this_period: number
    monthly_payment: number
    current_value: number
}

export interface GoalGridItem {
    goal_id: string
    name: string
    term: string
    saved_this_period: number
    monthly_savings: number | null
    amount: number | null
    current_amount: number
}

export type TransferTarget =
    | { type: 'budget'; id: number; name: string }
    | { type: 'debt';   id: string; name: string }
    | { type: 'goal';   id: string; name: string }

export interface SpendingAnalysisResponse {
    global_health: GlobalHealthData
    category_breakdown: CategoryBreakdownItem[]
    budget_grid: BudgetGridItem[]
    debt_grid: DebtGridItem[]
    goal_grid: GoalGridItem[]
    owed_payments_total?: number
}
