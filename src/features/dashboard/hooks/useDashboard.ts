import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getDashboard, getMonthlySpending } from '../api/dashboard.api'

import type { RootState } from '../../../store'
import type { MonthlySpendingData } from '../types/dashboard.types'

interface UseDashboardResult {
    balance: number | null
    salary: number | null
    monthlySpending: MonthlySpendingData | null
    isLoading: boolean
    error: string | null
}

export const useDashboard = (): UseDashboardResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [balance, setBalance] = useState<number | null>(null)
    const [salary, setSalary] = useState<number | null>(null)
    const [monthlySpending, setMonthlySpending] = useState<MonthlySpendingData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                setError(null)
                const [dashboardRes, spendingRes] = await Promise.allSettled([
                    getDashboard(userId),
                    getMonthlySpending(userId),
                ])
                if (dashboardRes.status === 'fulfilled') {
                    setBalance(dashboardRes.value.data.balance)
                    setSalary(dashboardRes.value.data.salary)
                }
                if (spendingRes.status === 'fulfilled') {
                    setMonthlySpending(spendingRes.value.data)
                }
            } catch {
                setError('No se pudo cargar el dashboard')
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [userId])

    return { balance, salary, monthlySpending, isLoading, error }
}
