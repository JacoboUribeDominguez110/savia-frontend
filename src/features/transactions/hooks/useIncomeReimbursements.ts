import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import {
    getLinkedExpenses,
    getLinkableExpenses,
    linkReimbursement,
    unlinkReimbursement,
} from '../api/transactions.api'
import type { RootState } from '../../../store'

export const useIncomeReimbursements = (incomeId: string | null) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const queryClient = useQueryClient()

    const { data: linkedExpenses = [], isLoading } = useQuery({
        queryKey: ['linked-expenses', incomeId],
        queryFn: () => getLinkedExpenses(incomeId!).then(r => r.data),
        enabled: !!incomeId,
    })

    const { data: linkableExpenses = [], isLoading: isLoadingLinkable } = useQuery({
        queryKey: ['linkable-expenses', incomeId],
        queryFn: () => getLinkableExpenses(incomeId!).then(r => r.data),
        enabled: !!incomeId,
    })

    const link = useMutation({
        mutationFn: (expenseId: string) => linkReimbursement(expenseId, incomeId!, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['linked-expenses', incomeId] })
            queryClient.invalidateQueries({ queryKey: ['linkable-expenses', incomeId] })
        },
    })

    const unlink = useMutation({
        mutationFn: (expenseId: string) => unlinkReimbursement(expenseId, incomeId!, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['linked-expenses', incomeId] })
            queryClient.invalidateQueries({ queryKey: ['linkable-expenses', incomeId] })
        },
    })

    return { linkedExpenses, linkableExpenses, isLoading, isLoadingLinkable, link, unlink }
}
