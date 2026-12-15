import { AlertTriangle } from 'lucide-react'

import { statusConfig } from '../../utils/spending-analysis.utils'
import type { BudgetGridItem } from '../../types/spending-analysis.types'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

interface BudgetGridProps {
    budgets: BudgetGridItem[]
    onBudgetClick?: (budget: BudgetGridItem) => void
}

const BudgetGrid = ({ budgets, onBudgetClick }: BudgetGridProps) => {
    const { formatCurrency } = useUserPreferences()
    const sorted = [...budgets].sort((a, b) => b.percentage_used - a.percentage_used)

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-secondary-900 dark:text-white uppercase tracking-wide">Por presupuesto</h3>
                <span className="text-xs text-secondary-400 dark:text-secondary-500">Ordenado por % usado</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sorted.map((budget, i) => {
                    const isVirtual = budget.budget_id === -1

                    if (isVirtual) {
                        return (
                            <div
                                key={i}
                                className="rounded-xl p-3.5 border border-purple-200 dark:border-purple-800 bg-purple-50/30 dark:bg-purple-900/10"
                            >
                                <div className="flex items-start justify-between mb-2.5">
                                    <div className="min-w-0 flex-1 mr-2">
                                        <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{budget.name}</p>
                                        <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">{budget.category}</p>
                                    </div>
                                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 border-purple-200 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                                        Obligación
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500 mt-3">
                                    <span className="text-sm font-semibold text-purple-700 dark:text-purple-400">{formatCurrency(budget.spent)}</span>
                                    <span>pagado este período</span>
                                </div>
                            </div>
                        )
                    }

                    const status = statusConfig(budget, formatCurrency)
                    const isOver = budget.percentage_used > 100
                    const isClose = budget.percentage_used >= 75 && !isOver

                    return (
                        <div
                            key={i}
                            onClick={() => onBudgetClick?.(budget)}
                            className={`rounded-xl p-3.5 border ${
                                isOver ? 'border-red-200 dark:border-red-800 bg-red-50/30 dark:bg-red-900/10'
                                : isClose ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50/20 dark:bg-yellow-900/10'
                                : 'border-secondary-100 dark:border-secondary-700'
                            } ${onBudgetClick ? 'cursor-pointer hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-sm transition-all' : ''}`}
                        >
                            <div className="flex items-start justify-between mb-2.5">
                                <div className="min-w-0 flex-1 mr-2">
                                    <div className="flex items-center gap-1.5">
                                        {isOver && <AlertTriangle size={11} className="text-red-500 flex-shrink-0" />}
                                        <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{budget.name}</p>
                                    </div>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">{budget.category}</p>
                                </div>
                                <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 ${status.badge}`}>
                                    {status.text}
                                </span>
                            </div>

                            <div className="h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden mb-2">
                                <div
                                    className={`h-full rounded-full ${status.bar} transition-all duration-500`}
                                    style={{ width: `${Math.min(budget.percentage_used, 100)}%` }}
                                />
                            </div>

                            <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500">
                                <span>{formatCurrency(budget.spent)}</span>
                                <span>de {formatCurrency(budget.budget_total)}</span>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default BudgetGrid
