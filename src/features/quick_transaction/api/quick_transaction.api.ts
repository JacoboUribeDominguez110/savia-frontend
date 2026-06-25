import webServices from '../../../utils/webservices'

interface CreateTransactionPayload {
    user_id: string
    type: 'expense' | 'income'
    name: string
    value: number
    date?: string
    budget_id?: number
}

export const createTransaction = (data: CreateTransactionPayload) =>
    webServices.SetData({
        endpoint: '/api/transactions',
        data,
    })
