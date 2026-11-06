import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { fetchAllExpenses } from '../api/expenses.api'
import { adaptCategoryExpenses } from '../api/expenses.adapter'

import type { RootState } from '../../../store'
import type { ScheduledExpense, VariableExpense } from '../../../types/expenses'
import type { AllExpensesResponse } from '../api/expenses.api'
import type { ApiResponse } from '../../../types/api'

export const EXPENSES_QUERY_KEY = (userId: string) => ['expenses', userId] as const

export const useExpenses = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const queryClient = useQueryClient()

    const { data, isLoading, error } = useQuery({
        queryKey: EXPENSES_QUERY_KEY(userId),
        queryFn: () => fetchAllExpenses(userId),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    const setScheduledExpenses = (updater: ScheduledExpense[] | ((prev: ScheduledExpense[]) => ScheduledExpense[])) => {
        queryClient.setQueryData<ApiResponse<AllExpensesResponse>>(
            EXPENSES_QUERY_KEY(userId),
            (old) => {
                if (!old) return old
                const prev = old.data?.scheduledExpenses ?? []
                const next = typeof updater === 'function' ? updater(prev) : updater
                return { ...old, data: { ...old.data, scheduledExpenses: next } }
            }
        )
    }

    const setVariableExpenses = (updater: VariableExpense[] | ((prev: VariableExpense[]) => VariableExpense[])) => {
        queryClient.setQueryData<ApiResponse<AllExpensesResponse>>(
            EXPENSES_QUERY_KEY(userId),
            (old) => {
                if (!old) return old
                const prev = old.data?.variableExpenses ?? []
                const next = typeof updater === 'function' ? updater(prev) : updater
                return { ...old, data: { ...old.data, variableExpenses: next } }
            }
        )
    }

    return {
        scheduledExpenses: data?.scheduledExpenses ?? [],
        variableExpenses: data?.variableExpenses ?? [],
        expensesByCategory: adaptCategoryExpenses(data?.expensesByCategory),
        isLoading,
        error,
        setScheduledExpenses,
        setVariableExpenses,
    }
}
