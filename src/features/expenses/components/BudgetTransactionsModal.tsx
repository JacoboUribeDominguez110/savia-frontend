import { useState } from 'react'
import { ChevronLeft, ChevronRight, Receipt } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useBudgetTransactions } from '../hooks/useBudgetTransactions'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

interface Props {
    categoryId:    string | null
    categoryName:  string
    categoryColor: string | null
    onClose:       () => void
}

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

const BudgetTransactionsModal = ({ categoryId, categoryName, categoryColor, onClose }: Props) => {
    const now = new Date()
    const [year,  setYear]  = useState(now.getFullYear())
    const [month, setMonth] = useState(now.getMonth() + 1)
    const { formatCurrency } = useUserPreferences()
    const { transactions, isLoading } = useBudgetTransactions(categoryId, year, month, true)

    const prevMonth = () => {
        if (month === 1) { setYear(y => y - 1); setMonth(12) }
        else setMonth(m => m - 1)
    }
    const nextMonth = () => {
        if (month === 12) { setYear(y => y + 1); setMonth(1) }
        else setMonth(m => m + 1)
    }

    const isCurrent = year === now.getFullYear() && month === now.getMonth() + 1
    const total     = transactions.reduce((s, t) => s + t.value, 0)

    return (
        <Modal isOpen title={categoryName} onClose={onClose} size="md">
            <div className="flex flex-col gap-4">

                {categoryColor && (
                    <div className="flex items-center gap-2">
                        <span
                            className="inline-block w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: categoryColor }}
                        />
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">
                            Presupuesto de {categoryName}
                        </span>
                    </div>
                )}

                <div className="flex items-center justify-between gap-2">
                    <button
                        onClick={prevMonth}
                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                    >
                        <ChevronLeft size={16} className="text-secondary-500" />
                    </button>
                    <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300 capitalize">
                        {MONTHS[month - 1]} {year}
                    </span>
                    <button
                        onClick={nextMonth}
                        disabled={isCurrent}
                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <ChevronRight size={16} className="text-secondary-500" />
                    </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
                    {isLoading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-secondary-100 dark:border-secondary-700 animate-pulse">
                                <div className="flex-1 space-y-1.5">
                                    <div className="h-3 bg-secondary-100 dark:bg-secondary-700 rounded w-3/4" />
                                    <div className="h-2.5 bg-secondary-100 dark:bg-secondary-700 rounded w-1/3" />
                                </div>
                                <div className="w-16 h-3 bg-secondary-100 dark:bg-secondary-700 rounded" />
                            </div>
                        ))
                    ) : transactions.length === 0 ? (
                        <div className="text-center py-10">
                            <Receipt size={32} className="mx-auto text-secondary-300 dark:text-secondary-600 mb-2" />
                            <p className="text-sm text-secondary-400 dark:text-secondary-500">
                                Sin transacciones este mes
                            </p>
                        </div>
                    ) : (
                        transactions.map(tx => (
                            <div
                                key={tx.id}
                                className="flex items-center gap-3 p-3 rounded-xl border border-secondary-100 dark:border-secondary-700"
                            >
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">
                                        {tx.name}
                                    </p>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                        {new Date(tx.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}
                                        {tx.budget_name && (
                                            <> · <span>{tx.budget_name}</span></>
                                        )}
                                    </p>
                                </div>
                                <span className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 shrink-0">
                                    {formatCurrency(tx.value)}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                {!isLoading && transactions.length > 0 && (
                    <div className="flex items-center justify-between pt-2 border-t border-secondary-100 dark:border-secondary-700 text-sm">
                        <span className="text-secondary-500 dark:text-secondary-400">
                            {transactions.length} {transactions.length === 1 ? 'transacción' : 'transacciones'}
                        </span>
                        <span className="font-semibold text-secondary-800 dark:text-secondary-200">
                            {formatCurrency(total)}
                        </span>
                    </div>
                )}

            </div>
        </Modal>
    )
}

export default BudgetTransactionsModal
