import webServices from '../../utils/webservices'
import type { ApiResponse } from '../../types/api'
import type { Transaction } from '../types/transactions.types'

export const getTransactions = (userId: string) =>
    webServices.GetData<ApiResponse<Transaction[]>>({
        endpoint: `/api/transactions/${userId}`,
    })

export interface UpdateTransactionPayload {
    name?: string
    value?: number
    date?: string
    category_id?: number | null
    notes?: string | null
}

export const updateTransaction = (id: string, data: UpdateTransactionPayload) =>
    webServices.SetData<ApiResponse<Transaction>>({
        endpoint: `/api/transactions/${id}`,
        data,
        method: 'PATCH',
    })

export const deleteTransaction = (id: string) =>
    webServices.SetData({
        endpoint: `/api/transactions/${id}`,
        method: 'DELETE',
    })
