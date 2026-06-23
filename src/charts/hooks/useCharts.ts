import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getCategoryChart } from '../../services/charts.services'

import type { RootState } from '../../store'
import type { CategoryPieChartValue } from '../../types/charts.types'

interface UseCategoryChartResult {
    categories: CategoryPieChartValue[]
    total: number
    isLoading: boolean
}

export const useCategoryChart = (): UseCategoryChartResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [categories, setCategories] = useState<CategoryPieChartValue[]>([])
    const [total, setTotal] = useState<number>(0)
    const [isLoading, setIsLoading] = useState<boolean>(false)

    useEffect(() => {
        const fetchCategoryGraph = async () => {
            try {
                setIsLoading(true)
                const response = await getCategoryChart(userId)
                setCategories(response.data.categories)
                setTotal(response.data.total_income)
            } catch {
                setCategories([])
                setTotal(0)
            } finally {
                setIsLoading(false)
            }
        }

        fetchCategoryGraph()
    }, [userId])

    return { categories, total, isLoading }
}
