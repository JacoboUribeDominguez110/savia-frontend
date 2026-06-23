import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import { getTransactions } from '../api/transactions.api'

import type { RootState } from '../../store'
import type { Transaction } from '../types/transactions.types'

interface UseTransactionsResult {
    transactions: Transaction[]
    isLoading: boolean
    error: string | null
}

export const useTransactions = (): UseTransactionsResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                setError(null)
                const response = await getTransactions(userId)
                setTransactions(response.data)
            } catch {
                setError('No se pudieron cargar las transacciones')
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [userId])

    return { transactions, isLoading, error }
}
