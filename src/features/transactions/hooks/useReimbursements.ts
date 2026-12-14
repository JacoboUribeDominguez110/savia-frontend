import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import {
    getReimbursements,
    getLinkableIncomes,
    linkReimbursement,
    unlinkReimbursement,
} from '../api/transactions.api'
import type { RootState } from '../../../store'

export const useReimbursements = (expenseId: string | null) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const queryClient = useQueryClient()

    const { data: reimbursements = [], isLoading } = useQuery({
        queryKey: ['reimbursements', expenseId],
        queryFn: () => getReimbursements(expenseId!).then(r => r.data),
        enabled: !!expenseId,
    })

    const { data: linkableIncomes = [], isLoading: isLoadingLinkable } = useQuery({
        queryKey: ['linkable-incomes', expenseId],
        queryFn: () => getLinkableIncomes(expenseId!, userId).then(r => r.data),
        enabled: !!expenseId,
    })

    const link = useMutation({
        mutationFn: (incomeId: string) => linkReimbursement(expenseId!, incomeId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reimbursements', expenseId] })
            queryClient.invalidateQueries({ queryKey: ['linkable-incomes', expenseId] })
        },
    })

    const unlink = useMutation({
        mutationFn: (incomeId: string) => unlinkReimbursement(expenseId!, incomeId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reimbursements', expenseId] })
            queryClient.invalidateQueries({ queryKey: ['linkable-incomes', expenseId] })
        },
    })

    const totalReimbursed = reimbursements.reduce((sum, r) => sum + r.value, 0)
    const filteredLinkableIncomes = linkableIncomes.filter(i => i.value >= 1000)

    return { reimbursements, linkableIncomes: filteredLinkableIncomes, isLoading, isLoadingLinkable, link, unlink, totalReimbursed }
}
