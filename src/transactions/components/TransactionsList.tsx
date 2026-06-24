import { useState } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { copFormatter } from '../../utils/format'
import type { Transaction, TransactionType } from '../types/transactions.types'

interface TransactionsListProps {
    transactions: Transaction[]
    isLoading: boolean
    error: string | null
    onTransactionClick?: (transaction: Transaction) => void
}

type Filter = 'all' | TransactionType

const FILTERS: { value: Filter; label: string }[] = [
    { value: 'all', label: 'Todas' },
    { value: 'income', label: 'Ingresos' },
    { value: 'expense', label: 'Gastos' },
]

const TransactionsList = ({ transactions, isLoading, error, onTransactionClick }: TransactionsListProps) => {
    const [filter, setFilter] = useState<Filter>('all')

    const filtered = filter === 'all'
        ? transactions
        : transactions.filter(t => t.type === filter)

    const renderContent = () => {
        if (isLoading) return (
            <div className="py-16 text-center text-secondary-400 text-sm">Cargando movimientos...</div>
        )
        if (error) return (
            <div className="py-16 text-center text-red-400 text-sm">{error}</div>
        )
        if (filtered.length === 0) return (
            <div className="py-16 text-center text-secondary-400 text-sm">No hay movimientos para mostrar</div>
        )
        return (
            <ul className="divide-y divide-secondary-50">
                {filtered.map(transaction => (
                    <li
                        key={transaction.id}
                        onClick={() => onTransactionClick?.(transaction)}
                        className={`flex items-center gap-4 px-5 py-3.5 hover:bg-secondary-50 transition-colors ${onTransactionClick ? 'cursor-pointer' : ''}`}
                    >
                        <div className={`p-2 rounded-lg shrink-0 ${
                            transaction.type === 'income'
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-red-50 text-red-500'
                        }`}>
                            {transaction.type === 'income'
                                ? <TrendingUp size={15} />
                                : <TrendingDown size={15} />
                            }
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-secondary-800 truncate">{transaction.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                {transaction.budget_name && (
                                    <span className="text-xs text-secondary-600 font-medium">{transaction.budget_name}</span>
                                )}
                                {transaction.budget_name && transaction.category_name && (
                                    <span className="text-xs text-secondary-300">·</span>
                                )}
                                {transaction.category_name && (
                                    <span className="text-xs text-secondary-400">{transaction.category_name}</span>
                                )}
                                {(transaction.budget_name || transaction.category_name) && transaction.date && (
                                    <span className="text-xs text-secondary-300">·</span>
                                )}
                                {transaction.date && (
                                    <span className="text-xs text-secondary-400">
                                        {new Date(transaction.date).toLocaleDateString('es-CO')}
                                    </span>
                                )}
                            </div>
                        </div>

                        {transaction.category_color && (
                            <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: transaction.category_color }}
                            />
                        )}

                        <p className={`text-sm font-semibold shrink-0 ${
                            transaction.type === 'income' ? 'text-emerald-600' : 'text-secondary-800'
                        }`}>
                            {transaction.type === 'income' ? '+' : '-'}{copFormatter.format(transaction.value)}
                        </p>
                    </li>
                ))}
            </ul>
        )
    }

    return (
        <div className="bg-white rounded-xl border border-secondary-200 shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100">
                <h2 className="text-base font-semibold text-secondary-900">Movimientos</h2>
                <div className="flex gap-1 bg-secondary-100 p-0.5 rounded-lg">
                    {FILTERS.map(f => (
                        <button
                            key={f.value}
                            onClick={() => setFilter(f.value)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                                filter === f.value
                                    ? 'bg-white text-secondary-900 shadow-sm'
                                    : 'text-secondary-500 hover:text-secondary-700'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {renderContent()}
        </div>
    )
}

export default TransactionsList
