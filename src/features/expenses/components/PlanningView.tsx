import { useState, useCallback } from 'react'
import { CalendarClock, ArrowRight, TrendingUp, TrendingDown, Check, Loader2, AlertCircle } from 'lucide-react'
import { useSelector } from 'react-redux'
import { useExpenses } from '../hooks/useExpenses'
import { useBudgetPlans } from '../hooks/useBudgetPlans'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import IncomeDistributor from './IncomeDistributor'
import type { RootState } from '../../../store'

const nextMonthYear = (): string => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString().slice(0, 7)
}

const nextMonthLabel = (): string => {
    const now = new Date()
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    return next.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
}

interface BudgetRow {
    id: number
    type: 'scheduled' | 'variable'
    name: string
    categoryName: string
    currentAmount: number
}

interface AmountInputProps {
    value: string
    onChange: (v: string) => void
    onBlur: () => void
}

const AmountInput = ({ value, onChange, onBlur }: AmountInputProps) => (
    <input
        type="number"
        min="0"
        step="1000"
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        className="w-32 px-2 py-1.5 text-sm text-right border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
    />
)

const PlanningView = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { scheduledExpenses, variableExpenses, isLoading: expensesLoading } = useExpenses()
    const monthYear = nextMonthYear()
    const { planMap, isLoading: plansLoading, upsertPlan, applyPlan, isApplying, applyError } = useBudgetPlans(monthYear)
    const { formatCurrency } = useUserPreferences()

    const [localAmounts, setLocalAmounts] = useState<Record<string, string>>({})
    const [applied, setApplied] = useState(false)

    const getKey = (type: string, id: number) => `${type}-${id}`

    const budgets: BudgetRow[] = [
        ...scheduledExpenses.map(se => ({
            id: se.id,
            type: 'scheduled' as const,
            name: se.name,
            categoryName: se.expense_type_name,
            currentAmount: parseFloat(se.amount),
        })),
        ...variableExpenses.map(ve => ({
            id: ve.id,
            type: 'variable' as const,
            name: ve.name,
            categoryName: ve.category_name ?? ve.expense_type_name ?? '',
            currentAmount: parseFloat(ve.unit_value) * (ve.quantity || 1),
        })),
    ]

    const getPlannedAmount = (key: string, currentAmount: number): number => {
        if (localAmounts[key] !== undefined) return parseFloat(localAmounts[key]) || 0
        return planMap.get(key) ?? currentAmount
    }

    const getDisplayValue = (key: string, currentAmount: number): string => {
        if (localAmounts[key] !== undefined) return localAmounts[key]
        const fromPlan = planMap.get(key)
        return fromPlan !== undefined ? String(fromPlan) : String(currentAmount)
    }

    const handleBlur = useCallback(async (type: 'scheduled' | 'variable', id: number, currentAmount: number) => {
        const key = getKey(type, id)
        const raw = localAmounts[key]
        if (raw === undefined) return
        const amount = parseFloat(raw) || 0
        if (amount === currentAmount && !planMap.has(key)) return
        await upsertPlan({
            user_id: userId,
            budget_type: type,
            budget_id: id,
            planned_amount: amount,
            month_year: monthYear,
        })
    }, [localAmounts, planMap, userId, monthYear, upsertPlan])

    const handleApply = async () => {
        // Flush any pending local changes first
        const pending = Object.entries(localAmounts)
        await Promise.all(pending.map(([key, raw]) => {
            const [type, idStr] = key.split('-')
            const id = parseInt(idStr)
            const amount = parseFloat(raw) || 0
            return upsertPlan({
                user_id: userId,
                budget_type: type as 'scheduled' | 'variable',
                budget_id: id,
                planned_amount: amount,
                month_year: monthYear,
            })
        }))
        await applyPlan()
        setLocalAmounts({})
        setApplied(true)
    }

    const hasChanges = budgets.some(b => {
        const key = getKey(b.type, b.id)
        const planned = getPlannedAmount(key, b.currentAmount)
        return planned !== b.currentAmount || planMap.has(key)
    })

    if (expensesLoading || plansLoading) {
        return (
            <div className="flex justify-center py-16">
                <Loader2 size={24} className="animate-spin text-secondary-400" />
            </div>
        )
    }

    const totalPlanned = budgets.reduce((s, b) => s + getPlannedAmount(getKey(b.type, b.id), b.currentAmount), 0)
    const sortedByPlanned = [...budgets].sort((a, b) =>
        getPlannedAmount(getKey(b.type, b.id), b.currentAmount) -
        getPlannedAmount(getKey(a.type, a.id), a.currentAmount)
    )

    return (
        <div className="space-y-6">
            <IncomeDistributor monthYear={monthYear} totalPlanned={totalPlanned} />

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20">
                        <CalendarClock size={20} className="text-primary-600" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-secondary-900 dark:text-white capitalize">
                            {nextMonthLabel()}
                        </h3>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400">
                            Edita los montos y aplica cuando estés listo
                        </p>
                    </div>
                </div>

                {hasChanges && !applied && (
                    <button
                        onClick={handleApply}
                        disabled={isApplying}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors"
                    >
                        {isApplying ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                        Aplicar plan
                    </button>
                )}

                {applied && (
                    <span className="flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400 font-medium">
                        <Check size={15} /> Plan aplicado
                    </span>
                )}
            </div>

            {applyError && (
                <div className="flex items-center gap-2 p-3 bg-error/10 rounded-xl text-sm text-error">
                    <AlertCircle size={15} />
                    {applyError instanceof Error ? applyError.message : 'Error al aplicar el plan'}
                </div>
            )}

            <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
                <div className="grid grid-cols-[1fr_auto_auto] text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50">
                    <span>Presupuesto</span>
                    <span className="text-right pr-6">Actual</span>
                    <span className="text-right">Próximo mes</span>
                </div>

                <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50">
                    {budgets.map(b => {
                        const key = getKey(b.type, b.id)
                        const planned = getPlannedAmount(key, b.currentAmount)
                        const diff = planned - b.currentAmount
                        const hasPlan = planMap.has(key) || localAmounts[key] !== undefined

                        return (
                            <div key={key} className="grid grid-cols-[1fr_auto_auto] items-center px-4 py-3 hover:bg-secondary-50 dark:hover:bg-secondary-700/30 transition-colors">
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{b.name}</p>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">{b.categoryName}</p>
                                </div>
                                <div className="px-6 text-right">
                                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                        {formatCurrency(b.currentAmount)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <AmountInput
                                        value={getDisplayValue(key, b.currentAmount)}
                                        onChange={v => setLocalAmounts(prev => ({ ...prev, [key]: v }))}
                                        onBlur={() => handleBlur(b.type, b.id, b.currentAmount)}
                                    />
                                    {hasPlan && diff !== 0 && (
                                        <div className={`flex items-center gap-0.5 text-xs font-medium ${diff > 0 ? 'text-error' : 'text-primary-600'}`}>
                                            {diff > 0
                                                ? <TrendingUp size={12} />
                                                : <TrendingDown size={12} />
                                            }
                                            {formatCurrency(Math.abs(diff))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {budgets.length > 0 && totalPlanned > 0 && (
                <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                            Distribución del plan
                        </h4>
                        <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-300">
                            {formatCurrency(totalPlanned)}
                        </span>
                    </div>
                    <div className="space-y-2">
                        {sortedByPlanned.map(b => {
                            const key = getKey(b.type, b.id)
                            const amount = getPlannedAmount(key, b.currentAmount)
                            const pct = (amount / totalPlanned) * 100

                            return (
                                <div key={key} className="flex items-center gap-2">
                                    <span className="w-28 text-xs text-secondary-600 dark:text-secondary-400 truncate shrink-0 text-right" title={b.name}>
                                        {b.name}
                                    </span>
                                    <div className="flex-1 bg-secondary-100 dark:bg-secondary-700 rounded-full h-3.5 overflow-hidden">
                                        <div
                                            className="h-full bg-primary-500 dark:bg-primary-400 rounded-full transition-all duration-300"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className="w-9 text-xs text-right text-secondary-500 dark:text-secondary-400 shrink-0">
                                        {pct.toFixed(0)}%
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {budgets.length === 0 && (
                <div className="text-center py-12 text-secondary-400">
                    <CalendarClock size={36} className="mx-auto mb-3" />
                    <p className="text-sm">No hay presupuestos activos para planificar</p>
                </div>
            )}
        </div>
    )
}

export default PlanningView
