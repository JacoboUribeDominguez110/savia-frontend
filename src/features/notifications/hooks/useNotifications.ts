import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { fetchNotifications } from '../api/notifications.api'
import type { RootState } from '../../../store'

export const useNotifications = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading } = useQuery({
        queryKey: ['notifications', userId],
        queryFn: () => fetchNotifications(userId).then(res => res.data),
        staleTime: 5 * 60 * 1000,
        refetchInterval: 5 * 60 * 1000,
    })

    return {
        notifications: data ?? [],
        count: data?.length ?? 0,
        isLoading,
    }
}
