import webServices from '../../utils/webservices'
import type { ApiResponse } from '../../types/api'
import type { Transaction } from '../types/transactions.types'

export const getTransactions = (userId: string) =>
    webServices.GetData<ApiResponse<Transaction[]>>({
        endpoint: `/api/transactions/${userId}`,
    })
