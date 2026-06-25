import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

import { getPockets } from '../api/dashboard.api'

import type { RootState } from '../../../store'
import type { PocketSummary } from '../types/dashboard.types'

interface UsePocketsSummaryResult {
    pockets: PocketSummary[]
    isLoading: boolean
    error: string | null
}

export const usePocketsSummary = (): UsePocketsSummaryResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [pockets, setPockets] = useState<PocketSummary[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPockets = async () => {
        try {
            setIsLoading(true)
            setError(null)
            const response = await getPockets(userId)
            setPockets([...response.data].sort((a, b) => Number(b.total_value) - Number(a.total_value)))
        } catch {
            setError('No se pudieron cargar los bolsillos')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchPockets()
    }, [userId])

    return { pockets, isLoading, error }
}
