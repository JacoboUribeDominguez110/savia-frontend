import webServices from '../../utils/webservices'

import type { ScheduledExpense } from '../../types/expenses'

interface ScheduledExpenseResponse {
    success: boolean
    data: ScheduledExpense
    message: string
}

interface DeleteResponse {
    success: boolean
    message: string
}

export interface CreateScheduledExpensePayload {
    name: string
    amount: number
    due_day: 1 | 15
    percentage: number
    user_id: string
    category_id?: number
}

export interface UpdateScheduledExpensePayload {
    name: string
    amount: number
    due_day: 1 | 15
    percentage: number
    user_id: string
    category_id?: number
}

export const createScheduledExpense = (data: CreateScheduledExpensePayload) =>
    webServices.SetData<ScheduledExpenseResponse>({
        endpoint: '/api/expenses/scheduled',
        method: 'POST',
        data,
    })

export const updateScheduledExpense = (id: string | number, data: UpdateScheduledExpensePayload) =>
    webServices.SetData<ScheduledExpenseResponse>({
        endpoint: `/api/expenses/scheduled/${id}`,
        method: 'PATCH',
        data,
    })

export const deleteScheduledExpense = (id: number) =>
    webServices.SetData<DeleteResponse>({
        endpoint: `/api/expenses/scheduled/${id}`,
        method: 'DELETE',
    })
