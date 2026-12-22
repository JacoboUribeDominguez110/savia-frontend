import { useState, useEffect, useCallback } from 'react'
import { fetchDebtOverrides, upsertDebtOverride } from '../api/debt-overrides.api'

export const useDebtPlannerOverrides = (monthYear: string) => {
    const [overrides, setOverrides] = useState<Map<string, number>>(new Map())
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        setIsLoading(true)
        fetchDebtOverrides(monthYear)
            .then(res => {
                if (res.success) {
                    const map = new Map<string, number>()
                    res.data.forEach(o => map.set(o.debt_id, o.amount))
                    setOverrides(map)
                }
            })
            .catch(() => { /* noop */ })
            .finally(() => setIsLoading(false))
    }, [monthYear])

    const setOverride = useCallback(async (debtId: string, amount: number) => {
        setOverrides(prev => { const m = new Map(prev); m.set(debtId, amount); return m })
        await upsertDebtOverride(debtId, monthYear, amount)
    }, [monthYear])

    return { overrides, isLoading, setOverride }
}
