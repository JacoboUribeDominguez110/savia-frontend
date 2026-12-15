import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { fetchIncomeSummary } from '../api/transactions.api'

import type { RootState } from '../../../store'
import type { TransactionPeriod } from '../types/transactions.types'

export const INCOME_SUMMARY_QUERY_KEY = (userId: string, period?: TransactionPeriod) =>
    ['income-summary', userId, period ?? 'all_time'] as const

export const useIncomeSummary = (period?: TransactionPeriod) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading, error } = useQuery({
        queryKey: INCOME_SUMMARY_QUERY_KEY(userId, period),
        queryFn: () => fetchIncomeSummary(userId, period),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    return {
        linked: data?.linked ?? [],
        available: data?.available ?? [],
        unlinked: data?.unlinked ?? [],
        isLoading,
        error,
    }
}
