import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getDashboard } from '../api/dashboard.api'

import type { RootState } from '../../../store'
import type { MonthlySpendingData, FinancialTrendPoint } from '../types/dashboard.types'

interface UseDashboardResult {
    balance: number | null
    salary: number | null
    monthlySpending: MonthlySpendingData | null
    financialTrend: FinancialTrendPoint[]
    isLoading: boolean
    error: string | null
}

export const useDashboard = (): UseDashboardResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [balance, setBalance] = useState<number | null>(null)
    const [salary, setSalary] = useState<number | null>(null)
    const [monthlySpending, setMonthlySpending] = useState<MonthlySpendingData | null>(null)
    const [financialTrend, setFinancialTrend] = useState<FinancialTrendPoint[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                setError(null)
                const { data } = await getDashboard(userId)
                setBalance(data.balance)
                setSalary(data.salary)
                setFinancialTrend(data.financial_trend ?? [])
                setMonthlySpending(data.monthly_expenses ?? null)
            } catch {
                setError('No se pudo cargar el dashboard')
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [userId])

    return { balance, salary, monthlySpending, financialTrend, isLoading, error }
}
