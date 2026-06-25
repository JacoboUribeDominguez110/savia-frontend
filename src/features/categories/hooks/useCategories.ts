import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { fetchCategories } from '../api/categories.api'

import type { RootState } from '../../../store'

export const useCategories = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading, error } = useQuery({
        queryKey: ['categories', userId],
        queryFn: () => fetchCategories(userId),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    return { categories: data ?? [], isLoading, error }
}
