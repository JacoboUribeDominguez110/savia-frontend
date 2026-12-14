import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import {
    fetchPlans,
    upsertPlan as apiUpsert,
    deletePlanItem as apiDelete,
    applyPlan as apiApply,
} from '../api/budget-plans.api'
import type { BudgetPlanItem } from '../api/budget-plans.api'
import { EXPENSES_QUERY_KEY } from './useExpenses'

export const useBudgetPlans = (monthYear: string) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const qc = useQueryClient()

    const invalidatePlans = () => qc.invalidateQueries({ queryKey: ['budget-plans', userId, monthYear] })

    const { data: plans = [], isLoading } = useQuery({
        queryKey: ['budget-plans', userId, monthYear],
        queryFn: () => fetchPlans(userId, monthYear).then(r => r.data),
        staleTime: 30_000,
        enabled: !!userId && !!monthYear,
    })

    const upsertMutation = useMutation({
        mutationFn: (item: Omit<BudgetPlanItem, 'id'>) => apiUpsert(item),
        onSuccess: invalidatePlans,
    })

    const deleteMutation = useMutation({
        mutationFn: ({ budgetType, budgetId }: { budgetType: string; budgetId: number }) =>
            apiDelete(budgetType, budgetId, monthYear),
        onSuccess: invalidatePlans,
    })

    const applyMutation = useMutation({
        mutationFn: () => apiApply(userId, monthYear),
        onSuccess: () => {
            invalidatePlans()
            qc.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY(userId) })
        },
    })

    const planMap = new Map<string, number>(
        (plans as BudgetPlanItem[]).map(p => [`${p.budget_type}-${p.budget_id}`, p.planned_amount])
    )

    return {
        plans: plans as BudgetPlanItem[],
        planMap,
        isLoading,
        upsertPlan: (item: Omit<BudgetPlanItem, 'id'>) => upsertMutation.mutateAsync(item),
        deletePlanItem: (budgetType: string, budgetId: number) => deleteMutation.mutateAsync({ budgetType, budgetId }),
        applyPlan: () => applyMutation.mutateAsync(),
        isApplying: applyMutation.isPending,
        applyError: applyMutation.error,
    }
}
