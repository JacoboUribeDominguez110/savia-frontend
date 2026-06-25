import { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { getTransactions } from '../api/transactions.api'
import { bumpTransactionsTick } from '../../../store/slices/sharedSlice'

import type { RootState } from '../../../store'
import type { Transaction, TransactionPeriod } from '../types/transactions.types'

interface UseTransactionsResult {
    transactions: Transaction[]
    isLoading: boolean
    error: string | null
    refetch: () => void
}

export const useTransactions = (period?: TransactionPeriod): UseTransactionsResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const tick = useSelector((state: RootState) => state.shared.transactionsTick)
    const dispatch = useDispatch()

    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                setError(null)
                const response = await getTransactions(userId, period)
                setTransactions(response.data)
            } catch {
                setError('No se pudieron cargar las transacciones')
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [userId, tick, period])

    const refetch = () => dispatch(bumpTransactionsTick())

    return { transactions, isLoading, error, refetch }
}
