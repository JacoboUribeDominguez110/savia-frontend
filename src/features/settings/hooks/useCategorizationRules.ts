import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import {
    fetchCategorizationRules,
    updateCategorizationRule,
    deleteCategorizationRule,
} from '../api/categorization-rules.api'
import { fetchAllExpenses } from '../../expenses/api/expenses.api'

export const useCategorizationRules = () => {
    const qc = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data = [], isLoading } = useQuery({
        queryKey: ['categorization-rules'],
        queryFn: () => fetchCategorizationRules().then(r => r.data),
        staleTime: 60_000,
    })

    const { data: expensesData } = useQuery({
        queryKey: ['all-expenses', userId],
        queryFn: () => fetchAllExpenses(userId).then(r => r.data),
        staleTime: 60_000,
        enabled: !!userId,
    })

    const allBudgets = [
        ...(expensesData?.scheduledExpenses ?? []).map(e => ({ id: e.id, name: e.name, type: 'scheduled' as const })),
        ...(expensesData?.variableExpenses ?? []).map(e => ({ id: e.id, name: e.name, type: 'variable' as const })),
    ].sort((a, b) => a.name.localeCompare(b.name))

    const updateMutation = useMutation({
        mutationFn: ({ id, budgetId }: { id: number; budgetId: number }) =>
            updateCategorizationRule(id, budgetId),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['categorization-rules'] }),
    })

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteCategorizationRule(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['categorization-rules'] }),
    })

    return {
        rules: data,
        isLoading,
        allBudgets,
        updateRule: (id: number, budgetId: number) => updateMutation.mutateAsync({ id, budgetId }),
        isUpdating: updateMutation.isPending,
        deleteRule: (id: number) => deleteMutation.mutateAsync(id),
        isDeleting: deleteMutation.isPending,
    }
}
