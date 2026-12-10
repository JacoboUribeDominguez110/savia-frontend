import { useState } from 'react'
import { Calendar } from 'lucide-react'

import { useSpendingAnalysis } from '../../hooks/useSpendingAnalysis'
import GlobalHealth from './GlobalHealth'
import CategoryBreakdown from './CategoryBreakdown'
import BudgetGrid from './BudgetGrid'

import { PERIOD_OPTIONS } from '../../types/transactions.types'
import type { TransactionPeriod } from '../../types/transactions.types'

const SpendingAnalysis = () => {
    const [period, setPeriod] = useState<TransactionPeriod>('this_month')
    const { globalHealth, categoryBreakdown, budgetGrid, isLoading, error } = useSpendingAnalysis(period)

    const periodLabel = PERIOD_OPTIONS.find(o => o.value === period)?.label ?? ''

    if (isLoading) return (
        <div className="space-y-4">
            <div className="h-10 bg-secondary-100 rounded-xl animate-pulse w-48 ml-auto" />
            <div className="h-36 bg-secondary-100 rounded-2xl animate-pulse" />
            <div className="h-48 bg-secondary-100 rounded-xl animate-pulse" />
            <div className="h-64 bg-secondary-100 rounded-xl animate-pulse" />
        </div>
    )

    if (error || !globalHealth) return (
        <div className="text-center py-12 text-secondary-500 text-sm">
            No se pudo cargar el análisis de gastos
        </div>
    )

    return (
        <div className="space-y-4">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-secondary-900 dark:text-white">Análisis de Gastos</h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        {periodLabel} — en qué estás gastando tu dinero
                    </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <Calendar size={14} className="text-secondary-400" />
                    <select
                        value={period}
                        onChange={e => setPeriod(e.target.value as TransactionPeriod)}
                        className="text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-1.5 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
                    >
                        {PERIOD_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            <GlobalHealth data={globalHealth} />
            <CategoryBreakdown categories={categoryBreakdown} totalSpent={globalHealth.spending_total} />
            <BudgetGrid budgets={budgetGrid} />
        </div>
    )
}

export default SpendingAnalysis
