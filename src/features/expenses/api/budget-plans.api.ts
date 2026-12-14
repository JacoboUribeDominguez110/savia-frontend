import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface BudgetPlanItem {
    id: number
    user_id: string
    budget_type: 'scheduled' | 'variable'
    budget_id: number
    planned_amount: number
    month_year: string
}

export const fetchPlans = (userId: string, monthYear: string) =>
    webServices.GetData<ApiResponse<BudgetPlanItem[]>>({
        endpoint: `/api/expenses/plans/${userId}`,
        params: { month_year: monthYear },
    })

export const upsertPlan = (item: Omit<BudgetPlanItem, 'id'>) =>
    webServices.SetData<ApiResponse<BudgetPlanItem>>({
        endpoint: '/api/expenses/plans',
        data: item,
        method: 'PUT',
    })

export const deletePlanItem = (budgetType: string, budgetId: number, monthYear: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/expenses/plans/${budgetType}/${budgetId}`,
        data: { month_year: monthYear },
        method: 'DELETE',
    })

export const applyPlan = (userId: string, monthYear: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: '/api/expenses/plans/apply',
        data: { user_id: userId, month_year: monthYear },
    })
