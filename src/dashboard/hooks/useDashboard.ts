import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getDashboard } from '../api/dashboard.api'

import type { RootState } from '../../store'

interface UseDashboardResult {
    balance: number | null
    salary: number | null
    isLoading: boolean
    error: string | null
}

export const useDashboard = (): UseDashboardResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [balance, setBalance] = useState<number | null>(null)
    const [salary, setSalary] = useState<number | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                setError(null)
                const response = await getDashboard(userId)
                setBalance(response.data.balance)
                setSalary(response.data.salary)
            } catch {
                setError('No se pudo cargar el dashboard')
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [userId])

    return { balance, salary, isLoading, error }
}
