import { AlertTriangle } from 'lucide-react'

import { statusConfig } from '../../utils/spending-analysis.utils'
import type { BudgetGridItem } from '../../types/spending-analysis.types'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

interface BudgetGridProps {
    budgets: BudgetGridItem[]
}

const BudgetGrid = ({ budgets }: BudgetGridProps) => {
    const { formatCurrency } = useUserPreferences()
    const sorted = [...budgets].sort((a, b) => b.percentage_used - a.percentage_used)

    return (
        <div className="bg-white rounded-xl border border-secondary-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-secondary-900 uppercase tracking-wide">Por presupuesto</h3>
                <span className="text-xs text-secondary-400">Ordenado por % usado</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sorted.map((budget, i) => {
                    const status = statusConfig(budget, formatCurrency)
                    const isOver = budget.percentage_used > 100
                    const isClose = budget.percentage_used >= 75 && !isOver

                    return (
                        <div key={i} className={`rounded-xl p-3.5 border ${
                            isOver ? 'border-red-200 bg-red-50/30'
                            : isClose ? 'border-yellow-200 bg-yellow-50/20'
                            : 'border-secondary-100'
                        }`}>
                            <div className="flex items-start justify-between mb-2.5">
                                <div className="min-w-0 flex-1 mr-2">
                                    <div className="flex items-center gap-1.5">
                                        {isOver && <AlertTriangle size={11} className="text-red-500 flex-shrink-0" />}
                                        <p className="text-sm font-medium text-secondary-900 truncate">{budget.name}</p>
                                    </div>
                                    <p className="text-xs text-secondary-400 mt-0.5">{budget.category}</p>
                                </div>
                                <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 ${status.badge}`}>
                                    {status.text}
                                </span>
                            </div>

                            <div className="h-1.5 bg-secondary-100 rounded-full overflow-hidden mb-2">
                                <div
                                    className={`h-full rounded-full ${status.bar} transition-all duration-500`}
                                    style={{ width: `${Math.min(budget.percentage_used, 100)}%` }}
                                />
                            </div>

                            <div className="flex justify-between text-xs text-secondary-400">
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
