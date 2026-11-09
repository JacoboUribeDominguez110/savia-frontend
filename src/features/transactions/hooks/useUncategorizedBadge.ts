import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getUncategorizedGroups } from '../api/transactions.api'
import type { MerchantGroup } from '../types/transactions.types'
import type { RootState } from '../../../store'

interface UseUncategorizedBadgeResult {
    groups: MerchantGroup[]
    count: number
    refetch: () => void
}

export const useUncategorizedBadge = (): UseUncategorizedBadgeResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const tick = useSelector((state: RootState) => state.shared.transactionsTick)

    const [groups, setGroups] = useState<MerchantGroup[]>([])
    const [fetchTick, setFetchTick] = useState(0)

    useEffect(() => {
        const fetch = async () => {
            try {
                const response = await getUncategorizedGroups(userId)
                setGroups(response.data)
            } catch {
                setGroups([])
            }
        }

        fetch()
    }, [userId, tick, fetchTick])

    const refetch = () => setFetchTick(n => n + 1)
    const count = groups.reduce((s, g) => s + g.count, 0)

    return { groups, count, refetch }
}
