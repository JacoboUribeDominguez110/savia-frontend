import { useState } from 'react'
import { TrendingDown, TrendingUp, Loader2, MinusCircle, Circle, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import Modal from '../../../../components/shared/modal/Modal'
import { useDayTransactions } from '../../../transactions/hooks/useDayTransactions'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { Transaction } from '../../../transactions/types/transactions.types'

interface DayTransactionsModalProps {
    date: string | null
    onClose: () => void
}

interface RowProps {
    transaction: Transaction
    excluded: boolean
    onToggle: (id: string) => void
}

const TransactionRow = ({ transaction, excluded, onToggle }: RowProps) => {
    const { formatCurrency } = useUserPreferences()
    const isExpense = transaction.type === 'expense'

    return (
        <div className={`flex items-center gap-3 py-2.5 border-b border-secondary-100 dark:border-secondary-700 last:border-0 transition-opacity ${excluded ? 'opacity-40' : ''}`}>
            <div
                className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: transaction.category_color ? `${transaction.category_color}22` : undefined }}
            >
                {isExpense
                    ? <TrendingDown size={14} className="text-red-400" />
                    : <TrendingUp size={14} className="text-primary-500" />
                }
            </div>

            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">
                    {transaction.display_name ?? transaction.name}
                </p>
                {transaction.category_name && (
                    <div className="flex items-center gap-1 mt-0.5">
                        {transaction.category_color && (
                            <span
                                className="inline-block w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: transaction.category_color }}
                            />
                        )}
                        <span className="text-xs text-secondary-400 dark:text-secondary-500 truncate">
                            {transaction.category_name}
                        </span>
                    </div>
                )}
            </div>

            <span className={`text-sm font-semibold flex-shrink-0 ${isExpense ? 'text-red-500' : 'text-primary-600 dark:text-primary-400'} ${excluded ? 'line-through' : ''}`}>
                {isExpense ? '-' : '+'}{formatCurrency(transaction.value)}
            </span>

            {isExpense && (
                <button
                    type="button"
                    onClick={() => onToggle(transaction.id)}
                    className="flex-shrink-0 text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors"
                    title={excluded ? 'Incluir en total' : 'Excluir del total'}
                >
                    {excluded
                        ? <MinusCircle size={15} className="text-secondary-400 dark:text-secondary-500" />
                        : <Circle size={15} />
                    }
                </button>
            )}
        </div>
    )
}

const DayTransactionsModal = ({ date, onClose }: DayTransactionsModalProps) => {
    const { formatDate, formatCurrency } = useUserPreferences()
    const { transactions, isLoading } = useDayTransactions(date)
    const navigate = useNavigate()
    const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())

    const toggleExclude = (id: string) => setExcludedIds(prev => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
    })

    if (!date) return null

    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes  = transactions.filter(t => t.type === 'income')

    const totalExpenses    = expenses.reduce((s, t) => s + Math.max(t.value - (t.total_reimbursed ?? 0), 0), 0)
    const totalIncomes     = incomes.reduce((s, t) => s + t.value, 0)
    const adjustedExpenses = expenses.filter(t => !excludedIds.has(t.id)).reduce((s, t) => s + Math.max(t.value - (t.total_reimbursed ?? 0), 0), 0)
    const excludedCount    = excludedIds.size
    const netFlow          = totalIncomes - (excludedCount > 0 ? adjustedExpenses : totalExpenses)

    const dateObj = new Date(`${date}T12:00:00`)
    const title = formatDate(dateObj, { weekday: 'long', day: 'numeric', month: 'long' })

    const goToTransactions = () => {
        navigate(`/transactions?date=${date}`)
        onClose()
    }

    return (
        <Modal isOpen title={title} onClose={onClose}>
            {isLoading ? (
                <div className="flex items-center justify-center py-10">
                    <Loader2 size={22} className="animate-spin text-secondary-400" />
                </div>
            ) : transactions.length === 0 ? (
                <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-8">
                    Sin transacciones este día
                </p>
            ) : (
                <div className="space-y-4">
                    {(totalExpenses > 0 || totalIncomes > 0) && (
                        <div className="flex gap-3">
                            {totalExpenses > 0 && (
                                <div className="flex-1 bg-red-50 dark:bg-red-900/10 rounded-xl px-3 py-2.5">
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">
                                        Gastos{excludedCount > 0 ? ` (sin ${excludedCount})` : ''}
                                    </p>
                                    <p className="text-sm font-semibold text-red-500 mt-0.5">
                                        {formatCurrency(excludedCount > 0 ? adjustedExpenses : totalExpenses)}
                                    </p>
                                    {excludedCount > 0 && (
                                        <p className="text-[10px] text-secondary-400 dark:text-secondary-500 line-through mt-0.5">
                                            {formatCurrency(totalExpenses)}
                                        </p>
                                    )}
                                </div>
                            )}
                            {totalIncomes > 0 && (
                                <div className="flex-1 bg-primary-50 dark:bg-primary-900/10 rounded-xl px-3 py-2.5">
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">Ingresos</p>
                                    <p className="text-sm font-semibold text-primary-600 dark:text-primary-400 mt-0.5">{formatCurrency(totalIncomes)}</p>
                                </div>
                            )}
                            {totalExpenses > 0 && totalIncomes > 0 && (
                                <div className={`flex-1 rounded-xl px-3 py-2.5 ${
                                    netFlow >= 0
                                        ? 'bg-emerald-50 dark:bg-emerald-900/10'
                                        : 'bg-amber-50 dark:bg-amber-900/10'
                                }`}>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">Flujo neto</p>
                                    <p className={`text-sm font-semibold mt-0.5 ${
                                        netFlow >= 0
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : 'text-amber-600 dark:text-amber-400'
                                    }`}>
                                        {netFlow >= 0 ? '+' : '−'}{formatCurrency(Math.abs(netFlow))}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    <div>
                        {transactions.map(t => (
                            <TransactionRow
                                key={t.id}
                                transaction={t}
                                excluded={excludedIds.has(t.id)}
                                onToggle={toggleExclude}
                            />
                        ))}
                    </div>

                    <button
                        onClick={goToTransactions}
                        className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors border-t border-secondary-100 dark:border-secondary-700 pt-3"
                    >
                        Ver en Transacciones
                        <ArrowRight size={12} />
                    </button>
                </div>
            )}
        </Modal>
    )
}

export default DayTransactionsModal
