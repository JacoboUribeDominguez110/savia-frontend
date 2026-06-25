import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import type { RootState } from '../../../store'
import { CHART_RESOLVER_REGISTRY } from '../utils/charts.resolver-registry'

interface UseChartDataResult {
    data: unknown[]
    details: Record<string, unknown>
    isLoading: boolean
}

export const useChartData = (chartId: string): UseChartDataResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [data, setData] = useState<unknown[]>([])
    const [details, setDetails] = useState<Record<string, unknown>>({})
    const [isLoading, setIsLoading] = useState<boolean>(false)

    useEffect(() => {
        const resolver = CHART_RESOLVER_REGISTRY[chartId]
        if (!resolver) return

        const fetchChart = async () => {
            try {
                setIsLoading(true)
                const result = await resolver(userId)
                setData(result.data)
                setDetails(result.details)
            } catch {
                setData([])
                setDetails({})
            } finally {
                setIsLoading(false)
            }
        }

        fetchChart()
    }, [chartId, userId])

    return { data, details, isLoading }
}
