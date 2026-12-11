import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { getStreak } from '../api/dashboard.api'
import type { RootState } from '../../../store'

export const useStreak = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading } = useQuery({
        queryKey: ['streak', userId],
        queryFn: () => getStreak(userId),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    return {
        streak: data?.streak ?? 0,
        lastVariableDate: data?.last_variable_date ?? null,
        isLoading,
    }
}
