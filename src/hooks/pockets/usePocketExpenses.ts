import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { getAllPocketExpenses, assignPocketExpense } from '../../services/pockets.services'
import type { AllPocketExpenses } from '../../services/pockets.services'

export const POCKET_EXPENSES_KEY = (userId: string) => ['pocket-expenses', userId] as const

export const usePocketExpenses = (userId: string, onAssigned?: () => void) => {
  const queryClient = useQueryClient()

  const { data: allExpenses, isLoading } = useQuery({
    queryKey: POCKET_EXPENSES_KEY(userId),
    queryFn: () => getAllPocketExpenses(userId),
    select: (res) => res.data as AllPocketExpenses,
    enabled: !!userId,
  })

  const { mutate: assign, isPending: isAssigning } = useMutation({
    mutationFn: ({ type, id, pocket_id }: { type: string; id: string; pocket_id: string | null }) =>
      assignPocketExpense(type, id, pocket_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: POCKET_EXPENSES_KEY(userId) })
      onAssigned?.()
    },
  })

  return { allExpenses, isLoading, assign, isAssigning }
}
