import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { fetchSpendingAnalysis } from '../api/transactions.api'

import type { RootState } from '../../../store'
import type { TransactionPeriod } from '../types/transactions.types'

export const SPENDING_ANALYSIS_QUERY_KEY = (userId: string, period?: TransactionPeriod) =>
    ['spending-analysis', userId, period ?? 'all_time'] as const

export const useSpendingAnalysis = (period?: TransactionPeriod) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading, error } = useQuery({
        queryKey: SPENDING_ANALYSIS_QUERY_KEY(userId, period),
        queryFn: () => fetchSpendingAnalysis(userId, period),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    return {
        globalHealth: data?.global_health ?? null,
        categoryBreakdown: data?.category_breakdown ?? [],
        budgetGrid: data?.budget_grid ?? [],
        debtGrid: data?.debt_grid ?? [],
        goalGrid: data?.goal_grid ?? [],
        owedPaymentsTotal: data?.owed_payments_total ?? 0,
        isLoading,
        error,
    }
}
