import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface CategorizationRule {
    id: number
    keyword: string
    budget_id: number
    budget_name: string | null
}

export const fetchCategorizationRules = () =>
    webServices.GetData<ApiResponse<CategorizationRule[]>>({
        endpoint: '/api/categorization-rules',
    })

export const updateCategorizationRule = (id: number, budgetId: number) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/categorization-rules/${id}`,
        method: 'PATCH',
        data: { budget_id: budgetId },
    })

export const deleteCategorizationRule = (id: number) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/categorization-rules/${id}`,
        method: 'DELETE',
        data: {},
    })
