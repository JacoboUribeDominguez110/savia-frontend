import { useState, useEffect, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { fetchGoalOverrides, upsertGoalOverride } from '../../goals/api/goal-overrides.api'

export const useGoalPlannerOverrides = (monthYear: string) => {
    const [overrides, setOverrides] = useState<Map<string, number>>(new Map())
    const [isLoading, setIsLoading] = useState(false)
    const queryClient = useQueryClient()

    useEffect(() => {
        setIsLoading(true)
        fetchGoalOverrides(monthYear)
            .then(res => {
                if (res.success) {
                    const map = new Map<string, number>()
                    res.data.forEach(o => map.set(o.goal_id, o.amount))
                    setOverrides(map)
                }
            })
            .catch(() => { /* noop */ })
            .finally(() => setIsLoading(false))
    }, [monthYear])

    const setOverride = useCallback(async (goalId: string, amount: number) => {
        setOverrides(prev => { const m = new Map(prev); m.set(goalId, amount); return m })
        await upsertGoalOverride(goalId, monthYear, amount)
        queryClient.invalidateQueries({ queryKey: ['spending-analysis'] })
    }, [monthYear, queryClient])

    return { overrides, isLoading, setOverride }
}
