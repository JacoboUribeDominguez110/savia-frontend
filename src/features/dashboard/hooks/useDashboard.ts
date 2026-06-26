import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getDashboard } from '../api/dashboard.api'
import {
    adaptFinancialHero,
    adaptFinancialSummary,
    adaptMonthlySpendingCard,
    adaptFinancialTrendChart,
} from '../api/dashboard.adapter'

import type { RootState } from '../../../store'
import type {
    FinancialHeroData,
    FinancialSummaryData,
    MonthlySpendingCardData,
    FinancialTrendChartData,
} from '../types/dashboard.types'

interface UseDashboardResult {
    financialHero: FinancialHeroData | null
    financialSummary: FinancialSummaryData | null
    monthlySpending: MonthlySpendingCardData | null
    financialTrend: FinancialTrendChartData
    isLoading: boolean
    error: string | null
}

export const useDashboard = (): UseDashboardResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [financialHero, setFinancialHero] = useState<FinancialHeroData | null>(null)
    const [financialSummary, setFinancialSummary] = useState<FinancialSummaryData | null>(null)
    const [monthlySpending, setMonthlySpending] = useState<MonthlySpendingCardData | null>(null)
    const [financialTrend, setFinancialTrend] = useState<FinancialTrendChartData>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                setError(null)
                const { data: raw } = await getDashboard(userId)
                setFinancialHero(adaptFinancialHero(raw))
                setFinancialSummary(adaptFinancialSummary(raw))
                setMonthlySpending(adaptMonthlySpendingCard(raw))
                setFinancialTrend(adaptFinancialTrendChart(raw))
            } catch {
                setError('No se pudo cargar el dashboard')
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [userId])

    return { financialHero, financialSummary, monthlySpending, financialTrend, isLoading, error }
}
