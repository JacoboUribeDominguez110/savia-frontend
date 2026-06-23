import { useMemo } from 'react'

import TransactionsSummary from './TransactionsSummary'
import TransactionsList from './TransactionsList'

import { useTransactions } from '../hooks/useTransactions'

const Transactions = () => {
    const { transactions, isLoading, error } = useTransactions()

    const { income, totalExpenses } = useMemo(() => ({
        income: transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.value, 0),
        totalExpenses: transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.value, 0),
    }), [transactions])

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-secondary-900">Transacciones</h1>
                <p className="text-sm text-secondary-500 mt-1">Resumen de ingresos, gastos y flujo de dinero</p>
            </div>

            <TransactionsSummary income={income} expenses={totalExpenses} />
            <TransactionsList transactions={transactions} isLoading={isLoading} error={error} />
        </div>
    )
}

export default Transactions
