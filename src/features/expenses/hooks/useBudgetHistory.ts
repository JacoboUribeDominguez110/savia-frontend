import { useQuery } from '@tanstack/react-query'
import { fetchBudgetHistory } from '../api/budget-history.api'

export const useBudgetHistory = (
    budgetType: 'scheduled' | 'variable' | null,
    budgetId: number | null,
    months = 6,
) => {
    return useQuery({
        queryKey: ['budget-history', budgetType, budgetId, months],
        queryFn: () => fetchBudgetHistory(budgetType!, budgetId!, months),
        select: (res) => res.data,
        enabled: !!budgetType && !!budgetId,
        staleTime: 5 * 60 * 1000,
    })
}
