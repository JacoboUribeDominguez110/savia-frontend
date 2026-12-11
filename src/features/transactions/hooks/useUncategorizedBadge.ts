import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getUncategorizedGroups, getAnonymousTransfers } from '../api/transactions.api'
import type { MerchantGroup, AnonymousTransfer } from '../types/transactions.types'
import type { RootState } from '../../../store'

interface UseUncategorizedBadgeResult {
    groups: MerchantGroup[]
    anonymousTransfers: AnonymousTransfer[]
    count: number
    refetch: () => void
}

export const useUncategorizedBadge = (): UseUncategorizedBadgeResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const tick = useSelector((state: RootState) => state.shared.transactionsTick)

    const [groups, setGroups] = useState<MerchantGroup[]>([])
    const [anonymousTransfers, setAnonymousTransfers] = useState<AnonymousTransfer[]>([])
    const [fetchTick, setFetchTick] = useState(0)

    useEffect(() => {
        const fetch = async () => {
            try {
                const [groupsRes, anonymousRes] = await Promise.all([
                    getUncategorizedGroups(userId),
                    getAnonymousTransfers(userId),
                ])
                setGroups(groupsRes.data)
                setAnonymousTransfers(anonymousRes.data)
            } catch {
                setGroups([])
                setAnonymousTransfers([])
            }
        }

        fetch()
    }, [userId, tick, fetchTick])

    const refetch = () => setFetchTick(n => n + 1)
    const count = groups.reduce((s, g) => s + g.count, 0) + anonymousTransfers.length

    return { groups, anonymousTransfers, count, refetch }
}
