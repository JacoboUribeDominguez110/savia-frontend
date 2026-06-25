import { useQuery } from '@tanstack/react-query'

import { getUserProfile } from '../api/users.api'

export const useUsersFacade = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['user-profile'],
        queryFn: () => getUserProfile().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })

    return { profile: data ?? null, isLoading }
}
