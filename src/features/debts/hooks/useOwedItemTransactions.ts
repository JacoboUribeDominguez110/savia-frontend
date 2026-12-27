import { useQuery } from '@tanstack/react-query'
import { fetchOwedItemTransactions } from '../api/debts.api'
import type { OwedItemTransactionsResponse } from '../api/debts.api'

export const useOwedItemTransactions = (owedItemId: string | null) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['owed-item-transactions', owedItemId],
    queryFn: () => fetchOwedItemTransactions(owedItemId!),
    select: (res) => res.data,
    enabled: !!owedItemId,
    staleTime: 60 * 1000,
  })

  return {
    detail: data as OwedItemTransactionsResponse | undefined,
    isLoading,
    error,
  }
}
