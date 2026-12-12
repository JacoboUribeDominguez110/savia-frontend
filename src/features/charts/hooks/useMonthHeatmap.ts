import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import { getDailyHeatmapChart } from '../../../services/charts.services'
import type { RootState } from '../../../store'

export const useMonthHeatmap = (year: number, month: number) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data, isLoading } = useQuery({
        queryKey: ['daily-heatmap', userId, year, month],
        queryFn: () => getDailyHeatmapChart(userId, year, month),
        select: (res) => res.data,
        staleTime: 2 * 60 * 1000,
    })

    return {
        days: data?.days ?? [],
        total: data?.total ?? 0,
        maxAmount: data?.max_amount ?? 0,
        isLoading,
    }
}
