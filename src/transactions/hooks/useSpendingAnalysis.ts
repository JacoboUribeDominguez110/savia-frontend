import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { fetchSpendingAnalysis } from '../api/transactions.api'

import type { RootState } from '../../store'

export const SPENDING_ANALYSIS_QUERY_KEY = (userId: string) => ['spending-analysis', userId] as const

export const useSpendingAnalysis = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading, error } = useQuery({
        queryKey: SPENDING_ANALYSIS_QUERY_KEY(userId),
        queryFn: () => fetchSpendingAnalysis(userId),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    return {
        globalHealth: data?.global_health ?? null,
        categoryBreakdown: data?.category_breakdown ?? [],
        budgetGrid: data?.budget_grid ?? [],
        isLoading,
        error,
    }
}
