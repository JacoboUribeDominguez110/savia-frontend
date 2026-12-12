import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import { fetchCategoryTransactions } from '../api/expenses.api'

export const useBudgetTransactions = (
    categoryId: string | null,
    year: number,
    month: number,
    enabled: boolean,
) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading } = useQuery({
        queryKey: ['budget-category-transactions', userId, categoryId, year, month],
        queryFn:  () => fetchCategoryTransactions(userId, categoryId, year, month),
        select:   (res) => res.data,
        enabled:  enabled && !!userId,
        staleTime: 2 * 60 * 1000,
    })

    return { transactions: data ?? [], isLoading }
}
