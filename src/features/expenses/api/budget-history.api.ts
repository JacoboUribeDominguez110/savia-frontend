import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface BudgetHistoryPoint {
    month: string
    planned_amount: number
    actual_spent: number
}

export const fetchBudgetHistory = (
    budgetType: 'scheduled' | 'variable',
    budgetId: number,
    months = 6,
) =>
    webServices.GetData<ApiResponse<BudgetHistoryPoint[]>>({
        endpoint: `/api/expenses/history/${budgetType}/${budgetId}`,
        params: { months: String(months) },
    })
