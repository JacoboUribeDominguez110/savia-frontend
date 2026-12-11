import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { getTransactionsByDate } from '../api/transactions.api'
import type { RootState } from '../../../store'

export const useDayTransactions = (date: string | null) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading } = useQuery({
        queryKey: ['transactions-by-date', userId, date],
        queryFn: () => getTransactionsByDate(userId, date!),
        enabled: !!date,
        select: (res) => res.data,
    })

    return { transactions: data ?? [], isLoading }
}
